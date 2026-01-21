// ===== نظام التطبيق الرئيسي =====
const App = {
    // حالة التطبيق
    state: {
        theme: 'light',
        currentPage: 'home',
        tasbihCount: 0,
        dailyTasbih: 0,
        weeklyTasbih: 0,
        monthlyTasbih: 0,
        totalTasbih: 0,
        tasbihTarget: 33,
        currentCity: {
            name: 'الجزائر العاصمة',
            wilaya: 'الجزائر',
            latitude: 36.752887,
            longitude: 3.042048,
            qiblaDirection: 101.5
        },
        prayers: {
            fajr: '04:30',
            dhuhr: '12:45',
            asr: '16:20',
            maghrib: '18:55',
            isha: '20:10'
        },
        prayerStatus: {
            fajr: false,
            dhuhr: false,
            asr: false,
            maghrib: false,
            isha: false
        },
        algerianCities: []
    },

    // التهيئة
    init: function() {
        console.log('🚀 App started');
        this.loadState();
        this.setup();
        this.bindEvents();
        this.startServices();
        
        // إظهار رسالة ترحيب
        setTimeout(() => {
            this.showNotification('مرحباً بك في أذكاري برو!', 'success');
        }, 1000);
    },

    // تحميل الحالة
    loadState: function() {
        const savedTheme = this.getStorage('theme');
        if (savedTheme) this.state.theme = savedTheme;

        this.state.tasbihCount = this.getStorage('tasbihCount', 0);
        this.state.dailyTasbih = this.getStorage('dailyTasbih', 0);
        this.state.weeklyTasbih = this.getStorage('weeklyTasbih', 0);
        this.state.monthlyTasbih = this.getStorage('monthlyTasbih', 0);
        this.state.totalTasbih = this.getStorage('totalTasbih', 0);
        this.state.tasbihTarget = this.getStorage('tasbihTarget', 33);
        
        const savedCity = this.getStorage('currentCity');
        if (savedCity) this.state.currentCity = savedCity;
        
        const savedPrayers = this.getStorage('prayers');
        if (savedPrayers) this.state.prayers = savedPrayers;
        
        const savedPrayerStatus = this.getStorage('prayerStatus');
        if (savedPrayerStatus) this.state.prayerStatus = savedPrayerStatus;
    },

    // الإعداد
    setup: function() {
        // تعيين الوضع
        document.documentElement.setAttribute('data-theme', this.state.theme);
        document.getElementById('theme-icon').className = 
            this.state.theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';

        // تحديث التواريخ
        this.updateDates();

        // تحديث عرض التسبيح
        this.updateTasbihDisplay();

        // تحديث أوقات الصلاة
        this.updatePrayerTimes();

        // تحديث القبلة
        this.initQibla();

        // تحديث إحصائيات التحدي
        this.updateChallenge();

        // تحديث المدينة الحالية
        this.updateCityDisplay();
    },

    // أحداث
    bindEvents: function() {
        // تحديث التواريخ كل دقيقة
        setInterval(() => this.updateDates(), 60000);
        
        // تحديث عداد الصلاة كل ثانية
        setInterval(() => this.updatePrayerCountdown(), 1000);
        
        // تحديث الوقت الحالي كل ثانية
        setInterval(() => this.updateCurrentTime(), 1000);
        
        // مراقبة حالة الشبكة
        if (navigator.onLine !== undefined) {
            window.addEventListener('online', () => {
                this.showNotification('تم استعادة الاتصال بالإنترنت', 'success');
            });
            
            window.addEventListener('offline', () => {
                this.showNotification('أنت غير متصل بالإنترنت', 'warning');
            });
        }
    },

    // بدء الخدمات
    startServices: function() {
        // بدء نظام الصلاة
        this.startPrayerSystem();
        
        // بدء نظام القبلة
        this.startCompass();
        
        // تحديث البيانات بانتظام
        setInterval(() => this.updateAppData(), 30000);
    },

    // ===== نظام الوضع (فاتح/داكن) =====
    toggleTheme: function() {
        this.state.theme = this.state.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.state.theme);
        
        const icon = document.getElementById('theme-icon');
        icon.className = this.state.theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        
        this.setStorage('theme', this.state.theme);
        this.showNotification(`تم التغيير إلى الوضع ${this.state.theme === 'light' ? 'الفاتح' : 'الداكن'}`, 'success');
    },

    // ===== نظام التنقل =====
    switchPage: function(pageId, element = null) {
        // إخفاء جميع الصفحات
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        // إزالة النشاط من جميع أزرار التنقل
        document.querySelectorAll('.nav-item').forEach(nav => {
            nav.classList.remove('active');
        });
        
        // إظهار الصفحة المطلوبة
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.add('active');
            this.state.currentPage = pageId;
            
            // تحديث الزر النشط
            if (element) {
                element.classList.add('active');
            } else {
                const navItem = document.querySelector(`.nav-item[href="#${pageId}"]`);
                if (navItem) navItem.classList.add('active');
            }
            
            // تشغيل تأثيرات خاصة لكل صفحة
            this.onPageLoad(pageId);
        }
    },

    onPageLoad: function(pageId) {
        switch(pageId) {
            case 'home':
                this.updatePrayerCountdown();
                break;
            case 'azkar':
                if (typeof AzkarSystem !== 'undefined') {
                    AzkarSystem.loadFromJSON();
                }
                break;
            case 'tasbih':
                this.updateTasbihDisplay();
                break;
            case 'qibla':
                this.startCompass();
                break;
            case 'prayer':
                this.updatePrayerTimes();
                this.updateCurrentTime();
                break;
        }
    },

    backToAzkarCategories: function() {
        this.switchPage('azkar');
    },

    // ===== نظام التواريخ =====
    updateDates: function() {
        const now = new Date();
        
        // التاريخ الميلادي
        const gregOptions = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        
        const gregDate = now.toLocaleDateString('ar-DZ', gregOptions);
        document.getElementById('greg-date').textContent = gregDate;
        
        // التاريخ الهجري
        const hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(now);
        
        document.getElementById('hijri-date').textContent = hijri;
        
        // تاريخ اليوم للصفحة الرئيسية
        const todayOptions = { 
            weekday: 'long', 
            day: 'numeric', 
            month: 'long' 
        };
        
        const todayDate = now.toLocaleDateString('ar-DZ', todayOptions);
        document.getElementById('today-date').textContent = todayDate;
        
        // تحديث تاريخ الصلاة
        const prayerDate = now.toLocaleDateString('ar-DZ', gregOptions);
        document.getElementById('prayer-date').textContent = prayerDate;
    },

    // ===== نظام التسبيح =====
    doTasbih: function(event) {
        // زيادة العداد
        this.state.tasbihCount++;
        this.state.dailyTasbih++;
        this.state.totalTasbih++;
        
        // التحقق من إعادة العداد
        if (this.state.tasbihCount >= this.state.tasbihTarget) {
            this.state.tasbihCount = 0;
            this.showNotification(`أكملت ${this.state.tasbihTarget} تسبيحة! بارك الله فيك`, 'success');
        }
        
        // حفظ البيانات
        this.setStorage('tasbihCount', this.state.tasbihCount);
        this.setStorage('dailyTasbih', this.state.dailyTasbih);
        this.setStorage('totalTasbih', this.state.totalTasbih);
        
        // تحديث العرض
        this.updateTasbihDisplay();
        
        // تأثير الجسيمات
        this.createParticles(event);
        
        // التحقق من الإنجازات
        this.checkAchievements();
        
        // تحديث التحدي
        this.updateChallenge();
    },

    updateTasbihDisplay: function() {
        // تحديث الأرقام
        document.getElementById('tasbih-val').textContent = this.state.tasbihCount;
        document.getElementById('stat-today').textContent = this.state.dailyTasbih;
        document.getElementById('stat-week').textContent = this.state.weeklyTasbih;
        document.getElementById('stat-month').textContent = this.state.monthlyTasbih;
        document.getElementById('stat-total').textContent = this.state.totalTasbih;
        document.getElementById('daily-count').textContent = this.state.dailyTasbih;
        
        // تحديث العداد
        document.getElementById('tasbih-current').textContent = this.state.tasbihCount;
        document.getElementById('tasbih-target').textContent = this.state.tasbihTarget;
        
        // تحديث دائرة التقدم
        const progress = (this.state.tasbihCount / this.state.tasbihTarget) * 100;
        const circle = document.getElementById('progress-circle');
        if (circle) {
            circle.style.strokeDasharray = `${progress}, 100`;
        }
    },

    resetTasbih: function() {
        this.state.tasbihCount = 0;
        this.setStorage('tasbihCount', 0);
        this.updateTasbihDisplay();
        this.showNotification('تم إعادة تعيين العداد', 'info');
    },

    setTasbihTarget: function(target) {
        this.state.tasbihTarget = target;
        this.setStorage('tasbihTarget', target);
        this.updateTasbihDisplay();
        this.showNotification(`تم تعيين الهدف إلى ${target} تسبيحة`, 'success');
    },

    createParticles: function(event) {
        const particles = 8;
        const colors = ['#4CAF50', '#2196F3', '#FF9800', '#E91E63'];
        
        for (let i = 0; i < particles; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            // حجم عشوائي
            const size = Math.random() * 10 + 5;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            
            // لون عشوائي
            const color = colors[Math.floor(Math.random() * colors.length)];
            particle.style.backgroundColor = color;
            
            // موضع الانطلاق
            const x = event?.clientX || window.innerWidth / 2;
            const y = event?.clientY || window.innerHeight / 2;
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;
            
            // اتجاه عشوائي
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 100 + 50;
            particle.style.setProperty('--x', `${Math.cos(angle) * distance}px`);
            particle.style.setProperty('--y', `${Math.sin(angle) * distance}px`);
            
            document.body.appendChild(particle);
            
            // إزالة الجسيم بعد الانتهاء
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.remove();
                }
            }, 1000);
        }
    },

    checkAchievements: function() {
        const achievements = [
            { count: 33, title: 'مبتدئ', message: 'أكملت 33 تسبيحة!' },
            { count: 100, title: 'منتظم', message: 'أكملت 100 تسبيحة!' },
            { count: 300, title: 'مثابر', message: 'أكملت 300 تسبيحة!' },
            { count: 1000, title: 'ذاكر', message: 'أكملت 1000 تسبيحة!' }
        ];
        
        achievements.forEach(achievement => {
            if (this.state.totalTasbih === achievement.count) {
                this.showNotification(`🏆 ${achievement.title}: ${achievement.message}`, 'success');
            }
        });
    },

    updateChallenge: function() {
        const challengeProgress = Math.min((this.state.dailyTasbih / 100) * 100, 100);
        const progressFill = document.getElementById('challenge-progress');
        const progressText = document.getElementById('challenge-text');
        
        if (progressFill) {
            progressFill.style.width = `${challengeProgress}%`;
        }
        
        if (progressText) {
            progressText.textContent = `${Math.round(challengeProgress)}%`;
        }
    },

    startChallenge: function() {
        this.showNotification('بدأت تحدي اليوم! حظاً موفقاً', 'success');
    },

    // ===== نظام الصلاة =====
    startPrayerSystem: function() {
        // جلب بيانات الصلاة
        this.fetchPrayerTimes();
        
        // تحديث العداد
        this.updatePrayerCountdown();
    },

    async fetchPrayerTimes() {
        try {
            const response = await fetch(
                `https://api.aladhan.com/v1/timingsByCity?city=${this.state.currentCity.name}&country=Algeria&method=3`
            );
            const data = await response.json();
            
            if (data.code === 200) {
                const timings = data.data.timings;
                this.state.prayers = {
                    fajr: this.formatTime(timings.Fajr),
                    dhuhr: this.formatTime(timings.Dhuhr),
                    asr: this.formatTime(timings.Asr),
                    maghrib: this.formatTime(timings.Maghrib),
                    isha: this.formatTime(timings.Isha)
                };
                
                this.updatePrayerTimes();
                this.setStorage('prayers', this.state.prayers);
            }
        } catch (error) {
            console.error('فشل جلب أوقات الصلاة:', error);
            // استخدام البيانات المحفوظة
            const savedPrayers = this.getStorage('prayers');
            if (savedPrayers) {
                this.state.prayers = savedPrayers;
                this.updatePrayerTimes();
            }
        }
    },

    formatTime: function(timeStr) {
        const [hours, minutes] = timeStr.split(':');
        const hour = parseInt(hours);
        const period = hour >= 12 ? 'م' : 'ص';
        const formattedHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
        return `${formattedHour}:${minutes}`;
    },

    updatePrayerTimes: function() {
        // تحديث أوقات الصلاة في الصفحة الرئيسية
        for (const [prayer, time] of Object.entries(this.state.prayers)) {
            const element = document.getElementById(`${prayer}-time`);
            if (element) {
                element.textContent = time;
            }
        }
        
        // تحديث أوقات الصلاة في صفحة الصلاة
        document.getElementById('fajr-card-time').textContent = this.state.prayers.fajr;
        document.getElementById('dhuhr-card-time').textContent = this.state.prayers.dhuhr;
        document.getElementById('asr-card-time').textContent = this.state.prayers.asr;
        document.getElementById('maghrib-card-time').textContent = this.state.prayers.maghrib;
        document.getElementById('isha-card-time').textContent = this.state.prayers.isha;
        
        // تحديث حالات الصلاة
        this.updatePrayerStatus();
        
        // تحديث إحصائيات الصلاة
        this.updatePrayerStats();
    },

    updatePrayerCountdown: function() {
        const now = new Date();
        const prayers = [
            { name: 'الفجر', key: 'fajr', time: this.state.prayers.fajr, element: 'fajr' },
            { name: 'الظهر', key: 'dhuhr', time: this.state.prayers.dhuhr, element: 'dhuhr' },
            { name: 'العصر', key: 'asr', time: this.state.prayers.asr, element: 'asr' },
            { name: 'المغرب', key: 'maghrib', time: this.state.prayers.maghrib, element: 'maghrib' },
            { name: 'العشاء', key: 'isha', time: this.state.prayers.isha, element: 'isha' }
        ];
        
        // إيجاد الصلاة التالية
        let nextPrayer = null;
        let minDiff = Infinity;
        
        prayers.forEach(prayer => {
            const prayerTime = this.parseTime(prayer.time, prayer.key);
            const diff = prayerTime - now;
            
            if (diff > 0 && diff < minDiff) {
                minDiff = diff;
                nextPrayer = prayer;
            }
        });
        
        // تحديث العداد
        if (nextPrayer) {
            const hours = Math.floor(minDiff / 3600000);
            const minutes = Math.floor((minDiff % 3600000) / 60000);
            const seconds = Math.floor((minDiff % 60000) / 1000);
            
            document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
            document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
            document.getElementById('seconds').textContent = seconds.toString().padStart(2, '0');
            
            document.getElementById('next-prayer-badge').textContent = nextPrayer.name;
            document.getElementById('next-prayer-time').textContent = nextPrayer.time;
            
            // تحديث إشعار الصلاة القادمة
            document.getElementById('next-prayer-name').textContent = nextPrayer.name;
            document.getElementById('next-prayer-countdown').textContent = 
                `بعد ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            
            // تحديث شريط التقدم
            const progress = this.calculatePrayerProgress();
            const progressFill = document.getElementById('prayer-progress-fill');
            if (progressFill) {
                progressFill.style.width = `${progress}%`;
            }
        }
    },

    parseTime: function(timeStr, prayerKey) {
        const [hours, minutes] = timeStr.split(':');
        let hour = parseInt(hours);
        
        // تحديد إذا كان الوقت صباحاً أو مساءً
        if (prayerKey === 'maghrib' || prayerKey === 'isha') {
            // المغرب والعشاء دائماً مساءً
            if (hour < 12) hour += 12;
        } else if (hour < 5) {
            // الفجر قبل 5 صباحاً هو صباح اليوم التالي
            hour += 12;
        }
        
        const date = new Date();
        date.setHours(hour, parseInt(minutes), 0, 0);
        return date;
    },

    calculatePrayerProgress: function() {
        let completed = 0;
        for (const status of Object.values(this.state.prayerStatus)) {
            if (status) completed++;
        }
        
        const progress = (completed / 5) * 100;
        document.getElementById('prayer-progress-text').textContent = `${completed}/5 صلوات`;
        return progress;
    },

    updatePrayerStatus: function() {
        const now = new Date();
        
        // تحديث حالات الصلاة في البطاقات
        Object.keys(this.state.prayerStatus).forEach(prayer => {
            const statusElement = document.getElementById(`${prayer}-card-status`);
            if (statusElement) {
                if (this.state.prayerStatus[prayer]) {
                    statusElement.innerHTML = '<i class="fas fa-check-circle"></i><span>مؤدّاة</span>';
                    statusElement.style.color = '#10b981';
                } else {
                    const prayerTime = this.parseTime(this.state.prayers[prayer], prayer);
                    const diff = prayerTime - now;
                    
                    if (diff <= 0) {
                        statusElement.innerHTML = '<i class="fas fa-clock"></i><span>فات وقتها</span>';
                        statusElement.style.color = '#ef4444';
                    } else if (diff <= 900000) { // 15 دقيقة
                        statusElement.innerHTML = '<i class="fas fa-exclamation-circle"></i><span>قريباً</span>';
                        statusElement.style.color = '#f59e0b';
                    } else {
                        statusElement.innerHTML = '<i class="fas fa-clock"></i><span>قادمة</span>';
                        statusElement.style.color = 'var(--text-secondary)';
                    }
                }
            }
        });
    },

    updatePrayerStats: function() {
        let completed = 0;
        for (const status of Object.values(this.state.prayerStatus)) {
            if (status) completed++;
        }
        
        const remaining = 5 - completed;
        const progress = Math.round((completed / 5) * 100);
        
        document.getElementById('prayer-completed').textContent = completed;
        document.getElementById('prayer-remaining').textContent = remaining;
        document.querySelector('.stat-card:nth-child(3) .stat-value').textContent = `${progress}%`;
    },

    markPrayer: function(prayer) {
        this.state.prayerStatus[prayer] = !this.state.prayerStatus[prayer];
        this.setStorage('prayerStatus', this.state.prayerStatus);
        
        const status = this.state.prayerStatus[prayer] ? 'مؤدّاة' : 'ملغية';
        this.showNotification(`تم ${status} صلاة ${this.getPrayerArabicName(prayer)}`, 'success');
        
        this.updatePrayerStatus();
        this.updatePrayerStats();
        this.calculatePrayerProgress();
    },

    getPrayerArabicName: function(prayer) {
        const names = {
            fajr: 'الفجر',
            dhuhr: 'الظهر',
            asr: 'العصر',
            maghrib: 'المغرب',
            isha: 'العشاء'
        };
        return names[prayer] || prayer;
    },

    setPrayerReminder: function() {
        this.showNotification('تم تفعيل تذكير الصلاة القادمة', 'success');
    },

    updateCurrentTime: function() {
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const period = hours >= 12 ? 'م' : 'ص';
        const formattedHours = hours > 12 ? hours - 12 : (hours === 0 ? 12 : hours);
        
        const timeElement = document.getElementById('current-time');
        if (timeElement) {
            timeElement.textContent = `${formattedHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
            timeElement.nextElementSibling.textContent = period;
        }
    },

    // ===== نظام القبلة =====
    initQibla: function() {
        this.updateQiblaDisplay();
    },

    calculateQiblaDirection: function(lat, lon) {
        // حساب اتجاه القبلة بناءً على إحداثيات مكة المكرمة
        const meccaLat = 21.4225;
        const meccaLon = 39.8262;
        
        const latRad = lat * Math.PI / 180;
        const lonRad = lon * Math.PI / 180;
        const meccaLatRad = meccaLat * Math.PI / 180;
        const meccaLonRad = meccaLon * Math.PI / 180;
        
        const y = Math.sin(meccaLonRad - lonRad);
        const x = Math.cos(latRad) * Math.tan(meccaLatRad) - Math.sin(latRad) * Math.cos(meccaLonRad - lonRad);
        
        let qibla = Math.atan2(y, x) * 180 / Math.PI;
        qibla = (qibla + 360) % 360;
        
        return Math.round(qibla);
    },

    startCompass: function() {
        if ('DeviceOrientationEvent' in window) {
            window.addEventListener('deviceorientation', this.handleCompass.bind(this), true);
        } else {
            this.showNotification('جهازك لا يدعم البوصلة', 'warning');
        }
    },

    handleCompass: function(event) {
        if (event.webkitCompassHeading !== undefined) {
            const heading = event.webkitCompassHeading;
            const qiblaDirection = this.state.currentCity.qiblaDirection;
            const rotation = heading - qiblaDirection;
            
            // تحديث السهم
            const arrow = document.getElementById('qibla-arrow');
            if (arrow) {
                arrow.style.transform = `translateX(-50%) rotate(${rotation}deg)`;
            }
            
            // تحديث الدرجات المعروضة
            const degreeElement = document.getElementById('qibla-degree');
            if (degreeElement) {
                degreeElement.textContent = `${Math.round(qiblaDirection)}°`;
            }
            
            // تحديث المسافة
            const distance = this.calculateDistanceToMecca();
            const distanceElement = document.getElementById('qibla-distance');
            if (distanceElement) {
                distanceElement.textContent = `${Math.round(distance)} كم`;
            }
        }
    },

    calculateDistanceToMecca: function() {
        const R = 6371; // نصف قطر الأرض بالكيلومترات
        const lat1 = this.state.currentCity.latitude * Math.PI / 180;
        const lon1 = this.state.currentCity.longitude * Math.PI / 180;
        const lat2 = 21.4225 * Math.PI / 180;
        const lon2 = 39.8262 * Math.PI / 180;
        
        const dLat = lat2 - lat1;
        const dLon = lon2 - lon1;
        
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1) * Math.cos(lat2) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    },

    updateQiblaDisplay: function() {
        const locationElement = document.getElementById('current-location');
        if (locationElement) {
            locationElement.textContent = this.state.currentCity.name;
        }
        
        const degreeElement = document.getElementById('qibla-degree');
        if (degreeElement) {
            degreeElement.textContent = `${this.state.currentCity.qiblaDirection}°`;
        }
        
        const distanceElement = document.getElementById('qibla-distance');
        if (distanceElement) {
            const distance = this.calculateDistanceToMecca();
            distanceElement.textContent = `${Math.round(distance)} كم`;
        }
    },

    // ===== نظام المدن =====
    loadAlgerianCities: function() {
        // قائمة ولايات الجزائر مع إحداثيات تقريبية واتجاه القبلة
        this.state.algerianCities = [
            { name: 'الجزائر العاصمة', wilaya: 'الجزائر', latitude: 36.752887, longitude: 3.042048, qiblaDirection: 101.5 },
            { name: 'وهران', wilaya: 'وهران', latitude: 35.6971, longitude: -0.6337, qiblaDirection: 99.8 },
            { name: 'قسنطينة', wilaya: 'قسنطينة', latitude: 36.3650, longitude: 6.6147, qiblaDirection: 102.1 },
            { name: 'عنابة', wilaya: 'عنابة', latitude: 36.9000, longitude: 7.7667, qiblaDirection: 103.2 },
            { name: 'باتنة', wilaya: 'باتنة', latitude: 35.5560, longitude: 6.1741, qiblaDirection: 101.8 },
            { name: 'بجاية', wilaya: 'بجاية', latitude: 36.7509, longitude: 5.0567, qiblaDirection: 102.3 },
            { name: 'بسكرة', wilaya: 'بسكرة', latitude: 34.8500, longitude: 5.7333, qiblaDirection: 101.0 },
            { name: 'بلعباس', wilaya: 'سيدي بلعباس', latitude: 35.2000, longitude: -0.6333, qiblaDirection: 99.5 },
            { name: 'تلمسان', wilaya: 'تلمسان', latitude: 34.8828, longitude: -1.3167, qiblaDirection: 99.0 },
            { name: 'تيزي وزو', wilaya: 'تيزي وزو', latitude: 36.7167, longitude: 4.0500, qiblaDirection: 101.9 },
            { name: 'الجلفة', wilaya: 'الجلفة', latitude: 34.6667, longitude: 3.2500, qiblaDirection: 100.5 },
            { name: 'سطيف', wilaya: 'سطيف', latitude: 36.1914, longitude: 5.4139, qiblaDirection: 102.0 },
            { name: 'سعيدة', wilaya: 'سعيدة', latitude: 34.8333, longitude: 0.1500, qiblaDirection: 100.2 },
            { name: 'سكيكدة', wilaya: 'سكيكدة', latitude: 36.8667, longitude: 6.9000, qiblaDirection: 102.8 },
            { name: 'تيارت', wilaya: 'تيارت', latitude: 35.3667, longitude: 1.3167, qiblaDirection: 100.8 },
            { name: 'تيبازة', wilaya: 'تيبازة', latitude: 36.6000, longitude: 2.4500, qiblaDirection: 101.2 },
            { name: 'غرداية', wilaya: 'غرداية', latitude: 32.4833, longitude: 3.6667, qiblaDirection: 98.5 },
            { name: 'غليزان', wilaya: 'غليزان', latitude: 35.7333, longitude: 0.5500, qiblaDirection: 100.6 },
            { name: 'المسيلة', wilaya: 'المسيلة', latitude: 35.7000, longitude: 4.5500, qiblaDirection: 101.7 },
            { name: 'معسكر', wilaya: 'معسكر', latitude: 35.4000, longitude: 0.1333, qiblaDirection: 100.3 },
            { name: 'ورقلة', wilaya: 'ورقلة', latitude: 31.9500, longitude: 5.3167, qiblaDirection: 99.2 },
            { name: 'أدرار', wilaya: 'أدرار', latitude: 27.8743, longitude: -0.2938, qiblaDirection: 97.8 },
            { name: 'الشلف', wilaya: 'الشلف', latitude: 36.1667, longitude: 1.3333, qiblaDirection: 100.9 },
            { name: 'الأغواط', wilaya: 'الأغواط', latitude: 33.8000, longitude: 2.8650, qiblaDirection: 100.0 },
            { name: 'أم البواقي', wilaya: 'أم البواقي', latitude: 35.8789, longitude: 7.1136, qiblaDirection: 102.5 },
            { name: 'البليدة', wilaya: 'البليدة', latitude: 36.4700, longitude: 2.8300, qiblaDirection: 101.3 },
            { name: 'البويرة', wilaya: 'البويرة', latitude: 36.3762, longitude: 3.9000, qiblaDirection: 101.8 },
            { name: 'تامنراست', wilaya: 'تامنراست', latitude: 22.7850, longitude: 5.5228, qiblaDirection: 96.5 },
            { name: 'تبسة', wilaya: 'تبسة', latitude: 35.4000, longitude: 8.1167, qiblaDirection: 102.9 },
            { name: 'خنشلة', wilaya: 'خنشلة', latitude: 35.4167, longitude: 7.1333, qiblaDirection: 102.4 },
            { name: 'سوق أهراس', wilaya: 'سوق أهراس', latitude: 36.2833, longitude: 7.9500, qiblaDirection: 102.7 },
            { name: 'تيبازة', wilaya: 'تيبازة', latitude: 36.6000, longitude: 2.4500, qiblaDirection: 101.2 },
            { name: 'ميلة', wilaya: 'ميلة', latitude: 36.4500, longitude: 6.2667, qiblaDirection: 102.2 },
            { name: 'عين الدفلى', wilaya: 'عين الدفلى', latitude: 36.2639, longitude: 1.9661, qiblaDirection: 101.0 },
            { name: 'النعامة', wilaya: 'النعامة', latitude: 33.2667, longitude: -0.3167, qiblaDirection: 99.8 },
            { name: 'عين تموشنت', wilaya: 'عين تموشنت', latitude: 35.3028, longitude: -1.1381, qiblaDirection: 99.3 },
            { name: 'غرادية', wilaya: 'غرداية', latitude: 32.4833, longitude: 3.6667, qiblaDirection: 98.5 },
            { name: 'المنيعة', wilaya: 'غرداية', latitude: 32.0333, longitude: 3.7500, qiblaDirection: 98.7 },
            { name: 'المغير', wilaya: 'الوادي', latitude: 33.9500, longitude: 5.9167, qiblaDirection: 101.5 },
            { name: 'الوادي', wilaya: 'الوادي', latitude: 33.3667, longitude: 6.8667, qiblaDirection: 101.9 },
            { name: 'برج بوعريريج', wilaya: 'برج بوعريريج', latitude: 36.0714, longitude: 4.7639, qiblaDirection: 102.1 },
            { name: 'بومرداس', wilaya: 'بومرداس', latitude: 36.7667, longitude: 3.4772, qiblaDirection: 101.5 },
            { name: 'الطارف', wilaya: 'الطارف', latitude: 36.7667, longitude: 8.3167, qiblaDirection: 103.1 },
            { name: 'مستغانم', wilaya: 'مستغانم', latitude: 35.9333, longitude: 0.0903, qiblaDirection: 100.4 },
            { name: 'المسيلة', wilaya: 'المسيلة', latitude: 35.7000, longitude: 4.5500, qiblaDirection: 101.7 },
            { name: 'عین البنیان', wilaya: 'الجزائر', latitude: 36.7833, longitude: 2.9167, qiblaDirection: 101.4 },
            { name: 'براقي', wilaya: 'الجزائر', latitude: 36.6667, longitude: 3.1167, qiblaDirection: 101.3 },
            { name: 'الرويبة', wilaya: 'الجزائر', latitude: 36.7333, longitude: 3.2667, qiblaDirection: 101.4 },
            { name: 'الحراش', wilaya: 'الجزائر', latitude: 36.7167, longitude: 3.1500, qiblaDirection: 101.4 },
            { name: 'باب الزوار', wilaya: 'الجزائر', latitude: 36.7167, longitude: 3.1833, qiblaDirection: 101.4 },
            { name: 'دار البيضاء', wilaya: 'الجزائر', latitude: 36.7167, longitude: 3.2167, qiblaDirection: 101.4 },
            { name: 'بئر مراد رايس', wilaya: 'الجزائر', latitude: 36.7333, longitude: 3.0500, qiblaDirection: 101.3 },
            { name: 'بئر توتة', wilaya: 'الجزائر', latitude: 36.6667, longitude: 3.0667, qiblaDirection: 101.3 },
            { name: 'حسين داي', wilaya: 'الجزائر', latitude: 36.7333, longitude: 3.1167, qiblaDirection: 101.4 },
            { name: 'القبة', wilaya: 'الجزائر', latitude: 36.7500, longitude: 3.0667, qiblaDirection: 101.4 },
            { name: 'بوزريعة', wilaya: 'الجزائر', latitude: 36.8000, longitude: 3.0167, qiblaDirection: 101.4 }
        ];
    },

    showCitySelector: function() {
        const modal = document.getElementById('city-modal');
        modal.classList.add('active');
        
        // ملء قائمة المدن
        this.renderCitiesList();
    },

    closeCitySelector: function() {
        const modal = document.getElementById('city-modal');
        modal.classList.remove('active');
    },

    renderCitiesList: function() {
        const citiesList = document.getElementById('cities-list');
        if (!citiesList) return;
        
        citiesList.innerHTML = '';
        
        this.state.algerianCities.forEach(city => {
            const cityElement = document.createElement('div');
            cityElement.className = `city-item-modal ${city.name === this.state.currentCity.name ? 'city-selected' : ''}`;
            cityElement.onclick = () => this.selectCity(city);
            
            cityElement.innerHTML = `
                <div>
                    <div class="city-name">${city.name}</div>
                    <div class="city-wilaya">${city.wilaya}</div>
                </div>
                <div>
                    <span>${city.qiblaDirection}°</span>
                </div>
            `;
            
            citiesList.appendChild(cityElement);
        });
    },

    filterCities: function(query) {
        const filteredCities = this.state.algerianCities.filter(city => 
            city.name.includes(query) || city.wilaya.includes(query)
        );
        
        const citiesList = document.getElementById('cities-list');
        if (!citiesList) return;
        
        citiesList.innerHTML = '';
        
        filteredCities.forEach(city => {
            const cityElement = document.createElement('div');
            cityElement.className = `city-item-modal ${city.name === this.state.currentCity.name ? 'city-selected' : ''}`;
            cityElement.onclick = () => this.selectCity(city);
            
            cityElement.innerHTML = `
                <div>
                    <div class="city-name">${city.name}</div>
                    <div class="city-wilaya">${city.wilaya}</div>
                </div>
                <div>
                    <span>${city.qiblaDirection}°</span>
                </div>
            `;
            
            citiesList.appendChild(cityElement);
        });
    },

    selectCity: function(city) {
        this.state.currentCity = city;
        this.setStorage('currentCity', city);
        
        // تحديث العرض
        this.updateCityDisplay();
        
        // إغلاق النافذة
        this.closeCitySelector();
        
        // إعادة جلب أوقات الصلاة للمدينة الجديدة
        this.fetchPrayerTimes();
        
        // تحديث القبلة
        this.updateQiblaDisplay();
        
        this.showNotification(`تم تغيير المدينة إلى ${city.name}`, 'success');
    },

    updateCityDisplay: function() {
        // تحديث في الشريط العلوي
        document.getElementById('current-city-display').textContent = this.state.currentCity.name;
        
        // تحديث في صفحة الصلاة
        document.getElementById('prayer-city').textContent = this.state.currentCity.name;
        document.getElementById('current-location').textContent = this.state.currentCity.name;
    },

    // ===== وظائف مساعدة =====
    showHistory: function() {
        this.showNotification('سجل التسبيح قريباً', 'info');
    },

    updateAppData: function() {
        this.updateDates();
        
        // تحديث إحصائيات الأسبوع والشهر
        const now = new Date();
        const day = now.getDay();
        const date = now.getDate();
        
        // إذا كان يوم جديد
        const lastUpdateDate = this.getStorage('lastUpdateDate');
        if (date !== lastUpdateDate) {
            // إعادة تعيين اليومي
            this.state.dailyTasbih = 0;
            this.setStorage('dailyTasbih', 0);
            this.setStorage('lastUpdateDate', date);
            
            // إذا كان أول يوم في الأسبوع
            if (day === 0) {
                this.state.weeklyTasbih = 0;
                this.setStorage('weeklyTasbih', 0);
            }
            
            // إذا كان أول يوم في الشهر
            if (date === 1) {
                this.state.monthlyTasbih = 0;
                this.setStorage('monthlyTasbih', 0);
            }
            
            this.updateTasbihDisplay();
        }
    },

    // ===== نظام الإشعارات =====
    showNotification: function(message, type = 'info') {
        const container = document.getElementById('notification-container');
        if (!container) return;
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${this.getNotificationIcon(type)}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(notification);
        
        // إزالة الإشعار بعد 5 ثوانٍ
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateY(-20px)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 5000);
        
        // إرسال إشعار النظام
        if (Notification.permission === 'granted') {
            new Notification('أذكاري برو', {
                body: message,
                icon: 'icon.png'
            });
        }
    },

    getNotificationIcon: function(type) {
        switch(type) {
            case 'success': return 'check-circle';
            case 'error': return 'exclamation-circle';
            case 'warning': return 'exclamation-triangle';
            default: return 'info-circle';
        }
    },

    // ===== نظام التخزين =====
    getStorage: function(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(`azkary_pro_${key}`);
            return data ? JSON.parse(data) : defaultValue;
        } catch (e) {
            console.error('فشل قراءة البيانات:', e);
            return defaultValue;
        }
    },

    setStorage: function(key, value) {
        try {
            localStorage.setItem(`azkary_pro_${key}`, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('فشل حفظ البيانات:', e);
            return false;
        }
    }
};

// ===== نظام الأذكار المتقدم =====
const AzkarSystem = {
    data: null,
    kafaraText: '',
    currentCategory: null,
    currentZekrIndex: 0,
    currentZekrCount: 0,
    
    // تحميل الأذكار من ملف JSON
    loadFromJSON: async function() {
        try {
            const response = await fetch('azkar.json');
            const data = await response.json();
            this.data = data.AZKAR_DATA;
            this.kafaraText = data.KAFARA_TEXT;
            
            console.log('✅ تم تحميل الأذكار بنجاح');
            this.updateCategoryStats();
            
            return true;
        } catch (error) {
            console.error('❌ خطأ في تحميل الأذكار:', error);
            this.showErrorMessage();
            return false;
        }
    },
    
    // عرض تفاصيل الفئة
    showCategoryDetail: function(categoryName) {
        if (!this.data) {
            this.showErrorMessage();
            return;
        }
        
        const category = this.data[categoryName];
        if (category) {
            this.currentCategory = categoryName;
            this.currentZekrIndex = 0;
            this.currentZekrCount = 0;
            
            App.switchPage('azkar-detail');
            this.displayCategoryDetail(category, categoryName);
        } else {
            this.showNoAzkar();
        }
    },
    
    // عرض تفاصيل الفئة
    displayCategoryDetail: function(azkarList, categoryName) {
        const title = document.getElementById('azkar-detail-title');
        const content = document.getElementById('azkar-detail-content');
        
        if (!title || !content) return;
        
        title.textContent = categoryName.split(' ')[0]; // إزالة الإيموجي
        content.innerHTML = '';
        
        if (!azkarList || azkarList.length === 0) {
            content.innerHTML = `
                <div class="no-azkar">
                    <i class="fas fa-book-open"></i>
                    <p>لا توجد أذكار في هذه الفئة حالياً</p>
                    <button class="btn-next" onclick="App.backToAzkarCategories()">
                        الرجوع
                    </button>
                </div>
            `;
            return;
        }
        
        // عرض الذكر الأول
        this.displayCurrentZekr(azkarList);
    },
    
    // عرض الذكر الحالي
    displayCurrentZekr: function(azkarList) {
        const content = document.getElementById('azkar-detail-content');
        if (!content || this.currentZekrIndex >= azkarList.length) return;
        
        const zekr = azkarList[this.currentZekrIndex];
        const zekrId = `${this.currentCategory}_${this.currentZekrIndex + 1}`;
        const savedCount = parseInt(localStorage.getItem(`azkar_${zekrId}_count`)) || 0;
        const targetCount = zekr.repeat || 1;
        const isCompleted = localStorage.getItem(`azkar_${zekrId}_completed`) === 'true';
        
        content.innerHTML = `
            <div class="zekr-detail-card glass-card">
                <div class="zekr-number">${this.currentZekrIndex + 1}</div>
                <div class="zekr-text">${zekr.text}</div>
                
                ${zekr.fadl ? `
                    <div class="zekr-fadl">
                        <i class="fas fa-star"></i>
                        ${zekr.fadl}
                    </div>
                ` : ''}
                
                ${!isCompleted ? `
                    <div class="zekr-counter">
                        <div class="counter-display">
                            <span class="counter-value" id="counter-value">${savedCount}</span>
                            <span class="counter-separator">/</span>
                            <span class="counter-total">${targetCount}</span>
                        </div>
                        
                        <div class="counter-buttons">
                            <button class="btn-counter increment" onclick="AzkarSystem.incrementCurrentZekr()">
                                <i class="fas fa-plus"></i>
                                زيادة
                            </button>
                            <button class="btn-counter reset" onclick="AzkarSystem.resetCurrentZekr()">
                                <i class="fas fa-redo"></i>
                                إعادة
                            </button>
                        </div>
                    </div>
                    
                    <button class="btn-counter complete" onclick="AzkarSystem.completeCurrentZekr()">
                        <i class="fas fa-check-circle"></i>
                        إكمال
                    </button>
                ` : `
                    <div class="counter-complete">
                        <i class="fas fa-check-circle"></i>
                        <h4>تم إكمال هذا الذكر</h4>
                        <p>أحسنت! بارك الله فيك</p>
                    </div>
                `}
                
                ${this.currentZekrIndex < azkarList.length - 1 ? `
                    <button class="btn-next" onclick="AzkarSystem.nextZekr()">
                        <i class="fas fa-arrow-left"></i>
                        التالي
                    </button>
                ` : `
                    <button class="btn-next" onclick="App.backToAzkarCategories()">
                        <i class="fas fa-home"></i>
                        الرجوع للفئات
                    </button>
                `}
            </div>
        `;
    },
    
    // زيادة عداد الذكر الحالي
    incrementCurrentZekr: function() {
        const azkarList = this.data[this.currentCategory];
        if (!azkarList) return;
        
        const zekr = azkarList[this.currentZekrIndex];
        const zekrId = `${this.currentCategory}_${this.currentZekrIndex + 1}`;
        const targetCount = zekr.repeat || 1;
        
        let currentCount = parseInt(localStorage.getItem(`azkar_${zekrId}_count`)) || 0;
        
        if (currentCount < targetCount) {
            currentCount++;
            localStorage.setItem(`azkar_${zekrId}_count`, currentCount);
            
            document.getElementById('counter-value').textContent = currentCount;
            
            // إذا وصل للعدد المطلوب
            if (currentCount >= targetCount) {
                this.completeCurrentZekr();
                App.showNotification('أحسنت! أكملت عدد المرات المطلوبة', 'success');
            }
        }
    },
    
    // إعادة تعيين عداد الذكر الحالي
    resetCurrentZekr: function() {
        const zekrId = `${this.currentCategory}_${this.currentZekrIndex + 1}`;
        localStorage.setItem(`azkar_${zekrId}_count`, 0);
        document.getElementById('counter-value').textContent = '0';
        App.showNotification('تم إعادة تعيين العداد', 'info');
    },
    
    // إكمال الذكر الحالي
    completeCurrentZekr: function() {
        const zekrId = `${this.currentCategory}_${this.currentZekrIndex + 1}`;
        localStorage.setItem(`azkar_${zekrId}_completed`, 'true');
        App.showNotification('تم إكمال الذكر', 'success');
        
        // تحديث العرض
        const azkarList = this.data[this.currentCategory];
        this.displayCurrentZekr(azkarList);
        
        // تحديث إحصائيات الفئة
        this.updateCategoryStats();
    },
    
    // الذكر التالي
    nextZekr: function() {
        const azkarList = this.data[this.currentCategory];
        if (!azkarList) return;
        
        if (this.currentZekrIndex < azkarList.length - 1) {
            this.currentZekrIndex++;
            this.displayCurrentZekr(azkarList);
        }
    },
    
    // تحديث إحصائيات الفئات
    updateCategoryStats: function() {
        if (!this.data) return;
        
        document.querySelectorAll('.category-card').forEach(card => {
            const categoryElement = card.querySelector('.category-stats span:first-child');
            if (categoryElement) {
                const categoryName = this.getCategoryFromCard(card);
                if (categoryName && this.data[categoryName]) {
                    const stats = this.getCategoryStats(categoryName);
                    if (stats) {
                        categoryElement.innerHTML = `<i class="fas fa-check"></i> ${stats.completed}/${stats.total}`;
                    }
                }
            }
        });
    },
    
    // الحصول على إحصائيات الفئة
    getCategoryStats: function(categoryName) {
        if (!this.data || !this.data[categoryName]) return null;
        
        const category = this.data[categoryName];
        let completed = 0;
        let total = category.length;
        
        category.forEach((zekr, index) => {
            const zekrId = `${categoryName}_${index + 1}`;
            if (localStorage.getItem(`azkar_${zekrId}_completed`) === 'true') {
                completed++;
            }
        });
        
        return { completed, total };
    },
    
    // الحصول على اسم الفئة من البطاقة
    getCategoryFromCard: function(card) {
        const icon = card.querySelector('.category-icon');
        if (!icon) return null;
        
        if (icon.classList.contains('morning')) return "اذكار الصباح ☀️";
        if (icon.classList.contains('evening')) return "اذكار المساء 🌙";
        if (icon.classList.contains('sleep')) return "اذكار النوم 😴";
        if (icon.classList.contains('prayer')) return "اذكار بعد الصلاة 📿";
        if (icon.classList.contains('mosque')) return "اذكار المسجد 🕋";
        if (icon.classList.contains('wakeup')) return "اذكار الاستيقاظ 🌅";
        return null;
    },
    
    // البحث في الأذكار
    searchAzkar: function(query) {
        if (!query.trim() || !this.data) {
            return;
        }
        
        const results = [];
        Object.entries(this.data).forEach(([categoryName, azkarList]) => {
            azkarList.forEach(zekr => {
                if (zekr.text.toLowerCase().includes(query.toLowerCase()) ||
                    (zekr.fadl && zekr.fadl.toLowerCase().includes(query.toLowerCase()))) {
                    results.push({
                        category: categoryName,
                        ...zekr
                    });
                }
            });
        });
        
        this.displaySearchResults(results, query);
    },
    
    // عرض نتائج البحث
    displaySearchResults: function(results, query) {
        const content = document.getElementById('azkar-content');
        if (!content) return;
        
        content.innerHTML = '';
        
        if (results.length === 0) {
            content.innerHTML = `
                <div class="no-azkar">
                    <i class="fas fa-search"></i>
                    <p>لا توجد نتائج للبحث: "${query}"</p>
                </div>
            `;
            return;
        }
        
        results.forEach(result => {
            const zekrElement = document.createElement('div');
            zekrElement.className = 'zekr-card glass-card';
            zekrElement.innerHTML = `
                <div class="zekr-header">
                    <span class="zekr-number">#</span>
                    <div class="zekr-category">
                        <span>${result.category}</span>
                    </div>
                </div>
                <div class="zekr-body">
                    <p class="zekr-text">${result.text}</p>
                    ${result.fadl ? `<p class="zekr-reference"><i class="fas fa-star"></i> ${result.fadl}</p>` : ''}
                </div>
            `;
            
            zekrElement.onclick = () => {
                this.showCategoryDetail(result.category);
            };
            
            content.appendChild(zekrElement);
        });
    },
    
    // رسائل الخطأ
    showErrorMessage: function() {
        const content = document.getElementById('azkar-content');
        if (!content) return;
        
        content.innerHTML = `
            <div class="error-azkar">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>خطأ في تحميل الأذكار</h3>
                <p>تعذر تحميل محتوى الأذكار. يرجى المحاولة مرة أخرى.</p>
                <button class="btn-retry" onclick="AzkarSystem.loadFromJSON()">
                    <i class="fas fa-redo"></i> إعادة المحاولة
                </button>
            </div>
        `;
    },
    
    showNoAzkar: function() {
        const content = document.getElementById('azkar-content');
        if (!content) return;
        
        content.innerHTML = `
            <div class="no-azkar">
                <i class="fas fa-book-open"></i>
                <p>لا توجد أذكار في هذه الفئة حالياً</p>
            </div>
        `;
    }
};

// جعل الكائنات متاحة عالمياً
window.App = App;
window.AzkarSystem = AzkarSystem;

// تهيئة التطبيق عند تحميل الصفحة
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        // تهيئة التطبيق مباشرة إذا لم يكن Cordova
        if (!window.cordova) {
            App.init();
        }
    });
} else {
    // إذا كانت الصفحة محملة بالفعل
    if (!window.cordova) {
        App.init();
    }
}