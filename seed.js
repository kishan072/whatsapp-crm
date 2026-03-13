require('dotenv').config();
const connectDB = require('./config/db');
const SalesRep = require('./models/SalesRep');
const bcrypt = require('bcryptjs');

const seed = async () => {
    await connectDB();

    const reps = [
        { name: 'Kishan Shetty',  email: 'kishanshetty72@gmail.com',  password: 'shetty5414',  role: 'admin' },
        { name: 'Ravi Kumar',  email: 'ravi@sgb.com',   password: 'sales123',  role: 'sales' },
        { name: 'Priya Singh', email: 'priya@sgb.com',  password: 'sales123',  role: 'sales' },
        { name: 'Arjun Nair',  email: 'arjun@sgb.com',  password: 'sales123',  role: 'sales' },
    ];

    for (const r of reps) {
        const exists = await SalesRep.findOne({ email: r.email });
        if (!exists) {
            const passwordHash = await bcrypt.hash(r.password, 10);
            await SalesRep.create({ name: r.name, email: r.email, passwordHash, role: r.role });
            console.log(`✅ Created: ${r.name} (${r.email})`);
        } else {
            console.log(`⏭ Already exists: ${r.email}`);
        }
    }

    console.log('\n🎉 Seed complete! You can now login with:');
    console.log('   admin@sgb.com / admin123  (admin)');
    console.log('   ravi@sgb.com  / sales123  (sales)');
    process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
