const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
    console.error('❌ ERREUR: JWT_SECRET non configuré dans .env');
    process.exit(1);
}

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'bracelet',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 10000
});

const allowedOrigins = [
    'exp://192.168.43.250:19000',
    'http://localhost:19006',
    'http://localhost:3000',
    'http://192.168.43.27',
    'http://localhost:19000',
    'https://7845b67b1218.ngrok-free.app',
    'https://*.ngrok-free.app'
];

app.use(cors({
    origin: function(origin, callback) {
        if (!origin || allowedOrigins.includes(origin) || origin.includes('ngrok-free.app')) {
            callback(null, true);
        } else {
            console.warn('⛔ CORS refusé pour origine:', origin);
            callback(new Error('Non autorisé par CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'marionneebami1@gmail.com',
        pass: process.env.EMAIL_PASS || 'sycu dmrc zoxd pivu'
    }
});

transporter.verify(function(error, success) {
    if (error) {
        console.error('❌ Erreur configuration email:', error);
    } else {
        console.log('✅ Serveur SMTP configuré avec succès');
    }
});

// ✅ LIGNE CORRIGÉE - Servir la page d'acceptation d'invitation
app.get('/accept-invitation', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'accept-invitation', 'index1.html'));
});

// ✅ RESTE DU CODE EXACTEMENT COMME AVANT
app.post('/api/register/parent', async(req, res) => {
    let conn;
    try {
        const requiredFields = ['nom', 'prenom', 'age', 'email', 'braceletCode', 'mot_de_passe', 'confirm_password'];
        const missingFields = requiredFields.filter(field => !req.body[field]);
        if (missingFields.length > 0) {
            return res.status(400).json({ success: false, message: 'Champs manquants', missingFields });
        }

        const { nom, prenom, age, email, braceletCode, mot_de_passe, confirm_password } = req.body;

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ success: false, message: 'Email invalide' });
        }
        if (mot_de_passe.length < 8) {
            return res.status(400).json({ success: false, message: 'Le mot de passe doit contenir au moins 8 caractères' });
        }
        if (mot_de_passe !== confirm_password) {
            return res.status(400).json({ success: false, message: 'Les mots de passe ne correspondent pas' });
        }

        conn = await pool.getConnection();
        await conn.beginTransaction();

        try {
            const [verification] = await conn.query(
                `SELECT bc.id, bc.is_used, u.id_users 
         FROM bracelet_codes bc
         LEFT JOIN users u ON bc.code = u.bracelet_code
         WHERE bc.code = ?`, [braceletCode.trim()]
            );

            if (verification.length === 0) {
                return res.status(400).json({ success: false, message: 'Code bracelet invalide' });
            }

            if (verification[0].is_used !== 0 || verification[0].id_users) {
                return res.status(400).json({ success: false, message: 'Code bracelet déjà utilisé' });
            }

            const [userExists] = await conn.query('SELECT id_users FROM users WHERE email = ?', [email.toLowerCase()]);
            if (userExists.length > 0) {
                return res.status(409).json({ success: false, message: 'Email déjà utilisé' });
            }

            const hashedPassword = await bcrypt.hash(mot_de_passe, 12);

            const [result] = await conn.query(
                `INSERT INTO users (nom, prenom, age, email, bracelet_code, mot_de_passe, role)
         VALUES (?, ?, ?, ?, ?, ?, 'parent')`, [nom.trim(), prenom.trim(), parseInt(age), email.toLowerCase(), braceletCode.trim(), hashedPassword]
            );

            await conn.query('UPDATE bracelet_codes SET is_used = 1 WHERE code = ?', [braceletCode.trim()]);
            await conn.commit();

            const token = jwt.sign({
                    id_users: result.insertId,
                    email: email.toLowerCase(),
                    nom: nom.trim(),
                    prenom: prenom.trim(),
                    bracelet_code: braceletCode.trim(),
                    role: 'parent'
                },
                process.env.JWT_SECRET, { expiresIn: '24h' }
            );

            return res.status(201).json({
                success: true,
                message: 'Inscription réussie !',
                data: {
                    token: token,
                    user: {
                        id_users: result.insertId,
                        nom: nom.trim(),
                        prenom: prenom.trim(),
                        age: parseInt(age),
                        email: email.toLowerCase(),
                        bracelet_code: braceletCode.trim(),
                        role: 'parent'
                    }
                }
            });

        } catch (err) {
            await conn.rollback();
            console.error('Erreur lors de l\'inscription parent:', err);
            return res.status(500).json({ success: false, message: 'Erreur serveur' });
        } finally {
            if (conn) conn.release();
        }
    } catch (err) {
        console.error('Erreur globale parent:', err);
        return res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
});

app.post('/api/verify-invitation', async(req, res) => {
    let conn;
    try {
        const { token } = req.body;

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        conn = await pool.getConnection();
        const [invitation] = await conn.query(
            `SELECT *, 
             CASE WHEN expires_at < NOW() THEN 1 ELSE 0 END as is_expired 
             FROM invitations 
             WHERE token = ?`, [token]
        );

        if (invitation.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Invitation introuvable'
            });
        }

        const inv = invitation[0];

        if (inv.is_expired) {
            return res.status(410).json({
                success: false,
                message: 'Invitation expirée'
            });
        }

        if (inv.accepted_at) {
            return res.status(409).json({
                success: false,
                message: 'Invitation déjà acceptée'
            });
        }

        return res.status(200).json({
            success: true,
            data: {
                email: inv.email_invite,
                role: inv.role,
                expires_at: inv.expires_at
            }
        });

    } catch (err) {
        // Gestion des erreurs JWT
    } finally {
        if (conn) conn.release();
    }
});


app.post('/api/invitation/accept', async(req, res) => {
    let conn;
    try {
        const { token } = req.body;
        if (!token) {
            return res.status(400).json({ success: false, message: 'Token manquant.' });
        }

        // Vérification du JWT ET de la date d'expiration
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        conn = await pool.getConnection();

        // Vérification de la validité dans la base
        const [invitation] = await conn.query(
            `SELECT * FROM invitations 
             WHERE token = ? 
             AND accepted_at IS NULL
             AND expires_at > NOW()`, [token]
        );

        if (invitation.length === 0) {
            const [expired] = await conn.query(
                `SELECT * FROM invitations 
                 WHERE token = ? 
                 AND expires_at <= NOW()`, [token]
            );

            if (expired.length > 0) {
                return res.status(410).json({
                    success: false,
                    message: 'L\'invitation a expiré'
                });
            }
            return res.status(404).json({
                success: false,
                message: 'Invitation introuvable ou déjà acceptée'
            });
        }

        // Mise à jour du statut
        await conn.query(
            `UPDATE invitations 
             SET statut = 'acceptee', accepted_at = NOW() 
             WHERE token = ?`, [token]
        );

        console.log(`✅ Invitation acceptée [${token.substring(0,15)}...]`);
        return res.status(200).json({
            success: true,
            message: 'Invitation acceptée avec succès'
        });

    } catch (err) {
        if (err instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
                success: false,
                message: 'Token invalide'
            });
        }
        if (err instanceof jwt.TokenExpiredError) {
            return res.status(410).json({
                success: false,
                message: 'L\'invitation a expiré'
            });
        }
        console.error('❌ Erreur:', err);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    } finally {
        if (conn) conn.release();
    }
});


const registerInvitedUser = async(req, res, role) => {
        let conn;
        try {
            const { nom, prenom, age, email, mot_de_passe, confirm_password, invitationToken } = req.body;
            if (!invitationToken) {
                return res.status(400).json({ success: false, message: 'Le token d\'invitation est manquant.' });
            }
            if (!nom || !prenom || !age || !email || !mot_de_passe || !confirm_password) {
                return res.status(400).json({ success: false, message: 'Tous les champs sont requis.' });
            }
            if (mot_de_passe !== confirm_password) {
                return res.status(400).json({ success: false, message: 'Les mots de passe ne correspondent pas.' });
            }
            conn = await pool.getConnection();
            await conn.beginTransaction();
            try {
                jwt.verify(invitationToken, process.env.JWT_SECRET);
                const [invitation] = await conn.query(
                    'SELECT id, email_invite, role, id_users, accepted_at FROM invitations WHERE token = ?', [invitationToken]
                );
                if (invitation.length === 0 || invitation[0].email_invite.toLowerCase() !== email.toLowerCase() || invitation[0].role !== role) {
                    await conn.rollback();
                    return res.status(400).json({ success: false, message: 'L\'invitation est invalide ou ne correspond pas aux informations fournies.' });
                }
                const [userExists] = await conn.query('SELECT id_users FROM users WHERE email = ?', [email.toLowerCase()]);
                if (userExists.length > 0) {
                    await conn.rollback();
                    return res.status(409).json({ success: false, message: 'Un compte avec cet email existe déjà.' });
                }
                const hashedPassword = await bcrypt.hash(mot_de_passe, 12);
                const [parent] = await conn.query('SELECT bracelet_code FROM users WHERE id_users = ?', [invitation[0].id_users]);
                if (parent.length === 0) {
                    await conn.rollback();
                    return res.status(404).json({ success: false, message: 'Le compte parent associé à cette invitation est introuvable.' });
                }
                const [result] = await conn.query(
                    `INSERT INTO users (nom, prenom, age, email, bracelet_code, mot_de_passe, role) VALUES (?, ?, ?, ?, ?, ?, ?)`, [nom.trim(), prenom.trim(), parseInt(age), email.toLowerCase(), parent[0].bracelet_code, hashedPassword, role]
                );

                // Marquer toutes les invitations pour cet email comme acceptées
                await conn.query(
                    `UPDATE invitations 
           SET statut = 'acceptee', accepted_at = NOW() 
           WHERE email_invite = ? AND accepted_at IS NULL`, [email.toLowerCase()]
                );

                await conn.commit();
                const sessionToken = jwt.sign({
                    id_users: result.insertId,
                    email: email.toLowerCase(),
                    role: role
                }, process.env.JWT_SECRET, { expiresIn: '24h' });
                return res.status(201).json({
                    success: true,
                    message: 'Inscription réussie !',
                    data: {
                        token: sessionToken,
                        user: {
                            id_users: result.insertId,
                            nom: nom.trim(),
                            prenom: prenom.trim(),
                            email: email.toLowerCase(),
                            role: role
                        }
                    }
                });
            } catch (err) {
                await conn.rollback();
                if (err instanceof jwt.JsonWebTokenError || err instanceof jwt.TokenExpiredError) {
                    return res.status(401).json({ success: false, message: 'Votre session d\'invitation a expiré. Veuillez demander un nouveau lien.' });
                }
                console.error(`Erreur inscription ${role}:`, err);
                return res.status(500).json({ success: false, message: 'Erreur serveur.' });
            }
        } catch (err) {
            console.error(`Erreur globale inscription ${role}:`, err);
            return res.status(500).json({ success: false, message: 'Erreur serveur.' });
        } finally {
            if (conn) conn.release();
        }
    }
    // Route pour l'inscription tuteur
    // ... (code précédent)

// Route pour l'inscription tuteur
app.post('/api/register/tuteur', async(req, res) => {
    let connection;
    try {
        const { email, nom, prenom, telephone, mot_de_passe, confirm_password, invitationToken, id_users } = req.body;

        if (!email || !nom || !prenom || !telephone || !mot_de_passe || !confirm_password || !invitationToken || !id_users) {
            console.warn('❌ Champs manquants pour inscription tuteur:', { email, nom, prenom, telephone, mot_de_passe: '***', confirm_password: '***', invitationToken: invitationToken ? invitationToken.substring(0, 10) + '...' : undefined, id_users });
            return res.status(400).json({
                error: 'Tous les champs sont obligatoires'
            });
        }

        if (mot_de_passe !== confirm_password) {
            return res.status(400).json({ success: false, message: 'Les mots de passe ne correspondent pas.' });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        try {
            let decodedToken;
            try {
                decodedToken = jwt.verify(invitationToken, process.env.JWT_SECRET);
            } catch (err) {
                if (err instanceof jwt.JsonWebTokenError || err instanceof jwt.TokenExpiredError) {
                    await connection.rollback();
                    return res.status(401).json({ success: false, message: 'Le token d\'invitation est invalide ou a expiré.' });
                }
                throw err;
            }

            if (decodedToken.invitedEmail.toLowerCase() !== email.toLowerCase() ||
                decodedToken.invitedRole !== 'tuteur' ||
                decodedToken.parentId != id_users) {
                await connection.rollback();
                return res.status(400).json({ success: false, message: 'L\'invitation est invalide ou ne correspond pas aux informations fournies.' });
            }

            const [invitations] = await connection.execute(
                'SELECT id, accepted_at FROM invitations WHERE token = ? AND email_invite = ? AND role = ?', [invitationToken, email.toLowerCase(), 'tuteur']
            );

            if (invitations.length === 0 || invitations[0].accepted_at) {
                await connection.rollback();
                return res.status(400).json({
                    error: 'Lien d\'invitation invalide ou déjà accepté'
                });
            }

            const [existingTuteurs] = await connection.execute(
                'SELECT id FROM tuteurs WHERE email = ?', [email]
            );

            if (existingTuteurs.length > 0) {
                await connection.rollback();
                return res.status(400).json({
                    error: 'Un compte tuteur avec cet email existe déjà'
                });
            }

            const saltRounds = 12;
            const hashedPassword = await bcrypt.hash(mot_de_passe, saltRounds);

            // ANCIENNE ÉTAPE 5 (récupération du bracelet_code) SUPPRIMÉE

            // 6. Insérer le tuteur dans la table `tuteurs`
            // NOTE: Assurez-vous que la table `tuteurs` n'exige plus 'bracelet_code_parent'
            // ou qu'elle a une valeur par défaut NULL ou appropriée.
            const [result] = await connection.execute(
                `INSERT INTO tuteurs
                 (email, nom, prenom, telephone, mot_de_passe, date_inscription, statut, role, id_users)
                 VALUES (?, ?, ?, ?, ?, NOW(), 'actif', 'tuteur', ?)`, // 'bracelet_code_parent' a été retiré ici
                [email, nom, prenom, telephone, hashedPassword, id_users] // 'parentBraceletCode' a été retiré ici
            );
            const tuteurId = result.insertId;

            // 7. Marquer l'invitation comme acceptée dans la table `invitations`
            await connection.execute(
                'UPDATE invitations SET statut = ?, accepted_at = NOW() WHERE id = ?', ['acceptee', invitations[0].id]
            );

            // 8. Valider la transaction
            await connection.commit();

            // 9. Créer un token de session pour le nouveau tuteur
            const sessionToken = jwt.sign({
                id_tuteurs: tuteurId,
                email: email.toLowerCase(),
                nom: nom.trim(),
                prenom: prenom.trim(),
                role: 'tuteur'
            }, process.env.JWT_SECRET, { expiresIn: '24h' });


            res.status(201).json({
                success: true,
                message: 'Tuteur inscrit avec succès',
                data: {
                    token: sessionToken,
                    user: { id: tuteurId, email, nom, prenom, role: 'tuteur' }
                }
            });

        } catch (error) {
            await connection.rollback();
            console.error('Erreur inscription tuteur (transaction):', error);
            res.status(500).json({
                error: 'Erreur serveur lors de l\'inscription'
            });
        } finally {
            if (connection) connection.release();
        }
    } catch (error) {
        console.error('Erreur inscription tuteur (globale):', error);
        res.status(500).json({
            error: 'Erreur serveur lors de l\'inscription'
        });
    }
});

// Route pour l'inscription médecin (même logique)
app.post('/api/register/medecin', async(req, res) => {
    let connection;
    try {
        const { email, nom, prenom, telephone, mot_de_passe, confirm_password, invitationToken, id_users } = req.body;

        if (!email || !nom || !prenom || !telephone || !mot_de_passe || !confirm_password || !invitationToken || !id_users) {
            console.warn('❌ Champs manquants pour inscription médecin:', { email, nom, prenom, telephone, mot_de_passe: '***', confirm_password: '***', invitationToken: invitationToken ? invitationToken.substring(0, 10) + '...' : undefined, id_users });
            return res.status(400).json({
                error: 'Tous les champs sont obligatoires'
            });
        }

        if (mot_de_passe !== confirm_password) {
            return res.status(400).json({ success: false, message: 'Les mots de passe ne correspondent pas.' });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        try {
            let decodedToken;
            try {
                decodedToken = jwt.verify(invitationToken, process.env.JWT_SECRET);
            } catch (err) {
                if (err instanceof jwt.JsonWebTokenError || err instanceof jwt.TokenExpiredError) {
                    await connection.rollback();
                    return res.status(401).json({ success: false, message: 'Le token d\'invitation est invalide ou a expiré.' });
                }
                throw err;
            }

            if (decodedToken.invitedEmail.toLowerCase() !== email.toLowerCase() ||
                decodedToken.invitedRole !== 'medecin' ||
                decodedToken.parentId != id_users) {
                await connection.rollback();
                return res.status(400).json({ success: false, message: 'L\'invitation est invalide ou ne correspond pas aux informations fournies.' });
            }

            const [invitations] = await connection.execute(
                'SELECT id, accepted_at FROM invitations WHERE token = ? AND email_invite = ? AND role = ?', [invitationToken, email.toLowerCase(), 'medecin']
            );

            if (invitations.length === 0 || invitations[0].accepted_at) {
                await connection.rollback();
                return res.status(400).json({
                    error: 'Lien d\'invitation invalide ou déjà accepté'
                });
            }

            const [existingMedecins] = await connection.execute(
                'SELECT id FROM medecins WHERE email = ?', [email]
            );

            if (existingMedecins.length > 0) {
                await connection.rollback();
                return res.status(400).json({
                    error: 'Un compte médecin avec cet email existe déjà'
                });
            }

            const saltRounds = 12;
            const hashedPassword = await bcrypt.hash(mot_de_passe, saltRounds);

            // ANCIENNE ÉTAPE 5 (récupération du bracelet_code) SUPPRIMÉE

            // 6. Insérer le médecin dans la table `medecins`
            // NOTE: Assurez-vous que la table `medecins` n'exige plus 'bracelet_code_parent'
            // ou qu'elle a une valeur par défaut NULL ou appropriée.
            const [result] = await connection.execute(
                `INSERT INTO medecins
                 (email, nom, prenom, telephone, mot_de_passe, date_inscription, statut, id_users)
                 VALUES (?, ?, ?, ?, ?, NOW(), 'actif', ?)`, // 'bracelet_code_parent' a été retiré ici
                [email, nom, prenom, telephone, hashedPassword, id_users] // 'parentBraceletCode' a été retiré ici
            );

            const medecinId = result.insertId;

            // 7. Marquer l'invitation comme acceptée dans la table `invitations`
            await connection.execute(
                'UPDATE invitations SET statut = ?, accepted_at = NOW() WHERE id = ?', ['acceptee', invitations[0].id]
            );

            // 8. Valider la transaction
            await connection.commit();

            // 9. Créer un token de session pour le nouveau médecin
            const sessionToken = jwt.sign({
                id_medecins: medecinId,
                email: email.toLowerCase(),
                nom: nom.trim(),
                prenom: prenom.trim(),
                role: 'medecin'
            }, process.env.JWT_SECRET, { expiresIn: '24h' });

            res.status(201).json({
                success: true,
                message: 'Médecin inscrit avec succès',
                data: {
                    token: sessionToken,
                    user: { id: medecinId, email, nom, prenom, role: 'medecin' }
                }
            });

        } catch (error) {
            await connection.rollback();
            console.error('Erreur inscription médecin (transaction):', error);
            res.status(500).json({
                error: 'Erreur serveur lors de l\'inscription'
            });
        } finally {
            if (connection) connection.release();
        }
    } catch (error) {
        console.error('Erreur inscription médecin (globale):', error);
        res.status(500).json({
            error: 'Erreur serveur lors de l\'inscription'
        });
    }
});

// ... (reste du code)

app.post('/api/invite', async(req, res) => {

    let conn;
    try {
        const { role, email, id_users } = req.body;
        if (!email || !role || !id_users) {
            return res.status(400).json({ success: false, message: 'Email, rôle et id_users sont requis' });
        }
        conn = await pool.getConnection();
        await conn.beginTransaction();
        try {


            // SUPPRIMER LA VÉRIFICATION DES INVITATIONS EN ATTENTE
            // Permettre l'envoi de multiples invitations même si d'autres sont en attente

            const inviteToken = jwt.sign({
                invitedEmail: email,
                invitedRole: role,
                parentId: id_users
            }, process.env.JWT_SECRET, { expiresIn: '7d' });

            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 7);

            await conn.query(
                `INSERT INTO invitations (token, email_invite, id_users, role, expires_at)
         VALUES (?, ?, ?, ?, ?)`, [inviteToken, email.toLowerCase(), id_users, role, expirationDate]
            );

            // URL CORRIGÉE
            const registrationLinkWeb = `https://7845b67b1218.ngrok-free.app/accept-invitation?token=${inviteToken}`;


            const mailOptions = {
                from: `"NeuroWatch" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: 'Invitation à rejoindre NeuroWatch',
                html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #000;">
            <h2>Bonjour,</h2>
            <p>Vous avez été invité(e) à rejoindre le suivi d'un enfant sur l'application <strong>NeuroWatch</strong> en tant que <strong>${role}</strong>.</p>
            <p>Pour accepter cette invitation et créer votre compte, veuillez cliquer sur le bouton ci-dessous :</p>
            
            <div style="text-align: center; margin: 25px 0;">
              <a href="${registrationLinkWeb}" 
                 style="background-color: #27AE60; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                Accepter l'invitation
              </a>
            </div>
            
            <p style="font-size: 0.9em; color: #000;">
              Ce lien est valide pendant 7 jours.<br>
            </p>
            
            <p>Si vous n'êtes pas à l'origine de cette demande, veuillez ignorer cet email.</p>
            <br>
            <p>Cordialement,<br>L'équipe NeuroWatch</p>
          </div>
        `
            };

            // Envoi d'email avec meilleure gestion d'erreurs
            try {
                const info = await transporter.sendMail(mailOptions);
                console.log('✅ Email envoyé avec succès:', info.messageId);
                await conn.commit();
                console.log(`✅ Invitation envoyée avec succès à ${email}`);

                return res.status(200).json({
                    success: true,
                    message: `Invitation envoyée à ${email}`,
                    emailSent: true
                });

            } catch (emailError) {
                await conn.rollback();
                console.error('❌ Erreur lors de l\'envoi de l\'email:', emailError);

                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de l\'envoi de l\'email. L\'invitation a été créée mais l\'email n\'a pas pu être envoyé.',
                    emailSent: false,
                    error: emailError.message
                });
            }

        } catch (err) {
            await conn.rollback();
            console.error('❌ Erreur lors de la création de l\'invitation:', err);
            throw err;
        }
    } catch (err) {
        console.error('❌ Erreur critique lors de l\'envoi de l\'invitation:', err);
        return res.status(500).json({
            success: false,
            message: 'Erreur serveur lors de l\'envoi de l\'invitation.',
            error: err.message
        });
    } finally {
        if (conn) conn.release();
    }
});

app.post('/api/login', async(req, res) => {
    let conn;
    console.log(`[${new Date().toISOString()}] - Début de la requête /api/login pour ${req.body.email}`);

    try {
        const { email, motDePasse, role } = req.body;

        if (!email || !motDePasse || !role) {
            console.log('❌ Champs manquants.');
            return res.status(400).json({ success: false, message: 'Email, mot de passe et rôle sont requis.' });
        }

        conn = await pool.getConnection();
        console.log('✅ Connexion à la base de données obtenue.');

        const query = 'SELECT id_users, email, nom, prenom, mot_de_passe, role, bracelet_code FROM users WHERE email = ?';

        console.log('⏳ Recherche de l\'utilisateur dans la BDD...');
        const [users] = await conn.query(query, [email.toLowerCase()]);
        console.log('✅ Recherche terminée.');

        if (users.length === 0) {
            console.log('❌ Utilisateur non trouvé.');
            return res.status(401).json({ success: false, message: 'Identifiants incorrects.' });
        }

        const user = users[0];
        console.log(`✅ Utilisateur trouvé : ${user.email}`);

        if (user.role !== role) {
            console.log(`❌ Mauvais rôle. Attendu: ${role}, Obtenu: ${user.role}`);
            return res.status(401).json({ success: false, message: 'Identifiants incorrects.' });
        }

        console.log('⏳ Comparaison du mot de passe avec bcrypt...');
        const isPasswordMatch = await bcrypt.compare(motDePasse, user.mot_de_passe);
        console.log('✅ Comparaison terminée.');

        if (!isPasswordMatch) {
            console.log('❌ Mot de passe incorrect.');
            return res.status(401).json({ success: false, message: 'Identifiants incorrects.' });
        }

        console.log('✅ Mot de passe correct. Création du token JWT...');
        const token = jwt.sign({ id_users: user.id_users, email: user.email, nom: user.nom, prenom: user.prenom, role: user.role, bracelet_code: user.bracelet_code },
            process.env.JWT_SECRET, { expiresIn: '24h' }
        );
        console.log('✅ Token créé. Envoi de la réponse au client.');

        return res.status(200).json({
            success: true,
            message: 'Connexion réussie !',
            data: { token, user: users[0] }
        });

    } catch (err) {
        console.error('💥 ERREUR CRITIQUE DANS /api/login:', err);
        return res.status(500).json({ success: false, message: 'Erreur interne du serveur.' });
    } finally {
        if (conn) {
            conn.release();
            console.log('✅ Connexion à la base de données libérée.');
        }
    }
});

app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route introuvable' });
});

app.use((err, req, res, next) => {
    console.error('Erreur non gérée:', err);
    res.status(500).json({ success: false, message: 'Erreur interne du serveur' });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Serveur lancé sur http://localhost:${PORT}`);
    console.log(`🌐 Accessible via ngrok: https://d80964c19173.ngrok-free.app`);
    console.log(`🔐 Origines autorisées: ${allowedOrigins.join(', ')}`);
    console.log(`🔒 JWT configuré: ${process.env.JWT_SECRET ? 'Oui' : 'Non'}`);
    console.log(`📧 Email configuré: ${process.env.EMAIL_USER ? process.env.EMAIL_USER : 'marionneebami1@gmail.com'}`);
    console.log(`⚡ Mode: ${process.env.NODE_ENV || 'development'}`);
});