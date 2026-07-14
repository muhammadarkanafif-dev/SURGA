const db = require('./src/config/db');

async function clearDatabase() {
    try {
        console.log('🧹 Membersihkan database...');
        
        // Hapus semua data
        await db.execute('DELETE FROM user_otps');
        await db.execute('DELETE FROM users');
        
        console.log('✅ Database berhasil dibersihkan!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error membersihkan database:', error);
        process.exit(1);
    }
}

clearDatabase();
