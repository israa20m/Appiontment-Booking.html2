// =====================================
// 1. بيانات المساقات والمحاضرين والأيام
// =====================================

const courses = [
    { id: 1, name: "تصميم وإدارة مواقع الإنترنت 1" },
    { id: 2, name: "قواعد البيانات" },
    { id: 3, name: "أساسيات البرمجة" }
];

const teachers = [
    { id: 1, name: "أ. أسامة إنشاصي", courseId: 1, days: ["الأحد", "الثلاثاء"] },
    { id: 2, name: "د. محمد أحمد", courseId: 1, days: ["الاثنين", "الأربعاء"] },
    { id: 3, name: "أ. أحمد علي", courseId: 2, days: ["الأحد", "الأربعاء"] },
    { id: 4, name: "د. خالد حسن", courseId: 2, days: ["الثلاثاء", "الخميس"] },
    { id: 5, name: "أ. سامي محمود", courseId: 3, days: ["الاثنين", "الخميس"] }
];


// =====================================
// 2. متغيرات الاختيارات
// =====================================

let selectedCourse = null;
let selectedTeacher = null;
let selectedDay = null;
let selectedTime = null;


// =====================================
// 3. تخزين الحجوزات
// =====================================

let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

function saveBookings() {
    localStorage.setItem("bookings", JSON.stringify(bookings));
}


// =====================================
// 4. عرض المساقات
// =====================================

function displayCourses() {

    const container = document.getElementById("courses");

    container.innerHTML = "";

    courses.forEach(course => {

        container.innerHTML += `
            <div class="card"
                 onclick="chooseCourse(${course.id})">
                <h3>${course.name}</h3>
            </div>
        `;

    });

}

displayCourses();


// =====================================
// 5. اختيار المساق وعرض المحاضرين
// =====================================

function chooseCourse(courseId) {

    selectedCourse = courses.find(c => c.id === courseId);

    selectedTeacher = null;
    selectedDay = null;
    selectedTime = null;

    document.getElementById("courseSection").hidden = true;
    document.getElementById("teacherSection").hidden = false;

    displayTeachers();

}

function displayTeachers() {

    const container = document.getElementById("teachers");

    container.innerHTML = "";

    const filteredTeachers = teachers.filter(
        teacher => teacher.courseId === selectedCourse.id
    );

    filteredTeachers.forEach(teacher => {

        container.innerHTML += `
            <div class="card"
                 onclick="chooseTeacher(${teacher.id})">
                <h3>${teacher.name}</h3>
            </div>
        `;

    });

}


// =====================================
// 6. اختيار المحاضر وعرض الأيام
// =====================================

function chooseTeacher(teacherId) {

    selectedTeacher = teachers.find(t => t.id === teacherId);

    selectedDay = null;
    selectedTime = null;

    document.getElementById("teacherSection").hidden = true;
    document.getElementById("daySection").hidden = false;

    displayDays();

}

function displayDays() {

    const container = document.getElementById("days");

    container.innerHTML = "";

    selectedTeacher.days.forEach(day => {

        container.innerHTML += `
            <div class="card"
                 onclick="chooseDay('${day}')">
                <h3>${day}</h3>
            </div>
        `;

    });

}


// =====================================
// 7. اختيار اليوم
// =====================================

function chooseDay(day) {

    selectedDay = day;

    document.getElementById("daySection").hidden = true;
    document.getElementById("timeSection").hidden = false;

    displayTimes();

}


// =====================================
// 8. توليد المواعيد كل 20 دقيقة
// =====================================

function displayTimes() {

    const container = document.getElementById("times");

    container.innerHTML = "";

    for (let minutes = 8 * 60; minutes < 15 * 60; minutes += 20) {

        let hours = Math.floor(minutes / 60);
        let mins = minutes % 60;

        // استبعاد وقت الاستراحة من 11 إلى 12
        if (minutes >= 11 * 60 && minutes < 12 * 60) {
            continue;
        }

        let startTime =
            String(hours).padStart(2, "0") + ":" +
            String(mins).padStart(2, "0");

        let endMinutes = minutes + 20;

        let endTime =
            String(Math.floor(endMinutes / 60)).padStart(2, "0") + ":" +
            String(endMinutes % 60).padStart(2, "0");

        let time = startTime + " - " + endTime;

        let isBooked = bookings.some(booking =>
            booking.teacherId === selectedTeacher.id &&
            booking.day === selectedDay &&
            booking.time === time
        );

        container.innerHTML += `
            <div class="card"
                 style="${isBooked ? 'background:#f5cccc;color:#900;' : ''}"
                 ${isBooked ? 'title="هذا الموعد محجوز"' :
                 `onclick="chooseTime('${time}')"`}>
                <h3>${time}</h3>
                <p>${isBooked ? "محجوز" : "متاح"}</p>
            </div>
        `;

    }

}


// =====================================
// 9. اختيار الموعد
// =====================================

function chooseTime(time) {

    selectedTime = time;

    document.getElementById("timeSection").hidden = true;
    document.getElementById("bookingSection").hidden = false;

}


// =====================================
// 10. تأكيد الحجز والتحقق من البيانات
// =====================================

document.getElementById("bookingForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const studentId = document.getElementById("studentId").value.trim();
    const email = document.getElementById("studentEmail").value.trim();
    const project = document.getElementById("projectTitle").value.trim();

    // التحقق من الاسم
    const namePattern = /^[\u0600-\u06FFa-zA-Z ]+$/;

    if (name.length < 3 || name.length > 100 || !namePattern.test(name)) {
        alert("يرجى إدخال اسم صحيح من 3 إلى 100 حرف.");
        return;
    }

    // التحقق من الرقم الجامعي
    if (!/^\d{10}$/.test(studentId)) {
        alert("الرقم الجامعي يجب أن يتكون من 8 أرقام.");
        return;
    }

    // التحقق من البريد الإلكتروني
    if (email.length > 100 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("يرجى إدخال بريد إلكتروني صحيح.");
        return;
    }

    // التحقق من عنوان المشروع
    if (project.length < 5 || project.length > 100) {
        alert("عنوان المشروع يجب أن يكون من 5 إلى 100 حرف.");
        return;
    }

    // منع الحجز المكرر
    const alreadyBooked = bookings.some(booking =>
        booking.teacherId === selectedTeacher.id &&
        booking.day === selectedDay &&
        booking.time === selectedTime
    );

    if (alreadyBooked) {
        alert("عذراً، هذا الموعد محجوز بالفعل.");
        return;
    }

    // إنشاء الحجز
    const newBooking = {

        course: selectedCourse.name,
        teacherId: selectedTeacher.id,
        teacher: selectedTeacher.name,
        day: selectedDay,
        time: selectedTime,
        studentName: name,
        studentId: studentId,
        email: email,
        project: project

    };

    bookings.push(newBooking);

    saveBookings();

    alert(
        "تم الحجز بنجاح!\n" +
        "الطالب: " + name + "\n" +
        "المحاضر: " + selectedTeacher.name + "\n" +
        "اليوم: " + selectedDay + "\n" +
        "الموعد: " + selectedTime
    );

    // تحديث المواعيد
    document.getElementById("bookingForm").reset();

    document.getElementById("bookingSection").hidden = true;
    document.getElementById("timeSection").hidden = false;

    displayTimes();

});


// =====================================
// 11. العودة إلى المراحل السابقة
// =====================================

function goBack(stage) {

    document.getElementById("courseSection").hidden = true;
    document.getElementById("teacherSection").hidden = true;
    document.getElementById("daySection").hidden = true;
    document.getElementById("timeSection").hidden = true;
    document.getElementById("bookingSection").hidden = true;

    if (stage === "course") {
        selectedCourse = null;
        selectedTeacher = null;
        selectedDay = null;
        selectedTime = null;

        document.getElementById("courseSection").hidden = false;
    }

    else if (stage === "teacher") {
        selectedTeacher = null;
        selectedDay = null;
        selectedTime = null;

        document.getElementById("teacherSection").hidden = false;
    }

    else if (stage === "day") {
        selectedDay = null;
        selectedTime = null;

        document.getElementById("daySection").hidden = false;
    }

}