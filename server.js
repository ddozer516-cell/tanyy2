const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// قاعدة البيانات المؤقتة في الذاكرة
const USERS = []; 
const BOOKINGS = []; 

// 1. مسار تسجيل الحساب الجديد (لاعب / صاحب ملعب مع إضافة المكان)
app.post('/api/register', async (req, res) => {
    const { username, phone, password, role, location } = req.body;
    
    if (USERS.find(u => u.username === username)) {
        return res.status(400).json({ message: 'اسم المستخدم مسجل مسبقاً، اختر اسماً آخر!' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = { 
        id: Date.now(), 
        username, 
        phone, 
        password: hashedPassword, 
        role,
        location: location || 'غير محدد' 
    };
    
    USERS.push(newUser);
    res.status(201).json({ message: 'تم تسجيل الحساب بنجاح' });
});

// 2. مسار تسجيل الدخول
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    const user = USERS.find(u => u.username === username);

    if (!user) return res.status(400).json({ message: 'اسم المستخدم غير موجود بالنظام!' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'كلمة المرور التي أدخلتها خاطئة!' });

    res.json({
        message: 'تم تسجيل الدخول بنجاح',
        user: { id: user.id, username: user.username, role: user.role, location: user.location }
    });
});

// 3. مسار إنشاء حجز جديد (مع تحديد مكان الملعب المطلوبة)
app.post('/api/bookings', (req, res) => {
    const { playerName, phone, fieldType, date, time, location, userId } = req.body;
    const newBooking = { 
        id: Date.now(), 
        playerName, 
        phone, 
        fieldType, 
        date, 
        time, 
        location, 
        userId 
    };
    BOOKINGS.push(newBooking);
    res.status(201).json({ message: 'تم تسجيل الحجز بنجاح', booking: newBooking });
});

// 4. مسار جلب الحجوزات المفلترة بناءً على مكان صاحب الملعب
app.get('/api/bookings', (req, res) => {
    const ownerLocation = req.query.location;
    if (ownerLocation) {
        const filteredBookings = BOOKINGS.filter(b => b.location === ownerLocation);
        return res.json(filteredBookings);
    }
    res.json(BOOKINGS);
});

app.listen(3000, () => {
    console.log('سيرفر Kick Off يعمل بنجاح الآن على الرابط: http://localhost:3000');
});
