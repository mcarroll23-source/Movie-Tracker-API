const bcrypt = require('bcryptjs');
const { User } = require('./setup');

async function initializeAdmin() {
    if (process.env.NODE_ENV !== 'production') {
        return;
    }

    const name = process.env.ADMIN_NAME || 'Administrator';
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
        throw new Error(
            'ADMIN_EMAIL and ADMIN_PASSWORD are required in production'
        );
    }

    if (
        password.length < 12 ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        throw new Error(
            'Administrator password must contain at least 12 characters and no more than 72 bytes'
        );
    }

    const existingUser = await User.findOne({
        where: { email }
    });

    if (existingUser) {
        if (existingUser.role !== 'admin') {
            throw new Error(
                'Administrator email belongs to a non-admin account'
            );
        }

        console.log('Production administrator already exists');
        return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
        name,
        email,
        password: hashedPassword,
        role: 'admin'
    });

    console.log('Production administrator created successfully');
}

module.exports = initializeAdmin;
