// Get selected doctor name
const doctorName = localStorage.getItem("selectedDoctorName") || "Your Doctor";
document.getElementById("doctor-name").innerText = `Booking with ${doctorName}`;

// Doctor info object
const doctorInfo = {
    "Dr. Omkar Yadav": { city: "Gorakhpur", fee: 1500, rating: 4.9, gender: "male" },
    "Dr. Susheela Verma": { city: "Deoria", fee: 1000, rating: 4.5, gender: "female" }
};

// Generate 20 time slots
function generateTimeSlots() {
    const slotSelect = document.getElementById("appointmentTime");
    slotSelect.innerHTML = "";
    let startHour = 9, startMinute = 0, slotsAdded = 0;

    while(slotsAdded < 20){
        let hour = startHour, minute = startMinute;
        let ampm = hour >= 12 ? "PM" : "AM";
        let displayHour = hour % 12 === 0 ? 12 : hour % 12;
        let displayMinute = minute < 10 ? "0" + minute : minute;
        let timeString = `${displayHour}:${displayMinute} ${ampm}`;

        const option = document.createElement("option");
        option.value = timeString;
        option.innerText = timeString;
        slotSelect.appendChild(option);

        startMinute += 30;
        if(startMinute >= 60){ startMinute = 0; startHour += 1; }

        slotsAdded++;
    }
}

generateTimeSlots();

// Handle form submission
document.getElementById("appointmentForm").addEventListener("submit", function(e){
    e.preventDefault();

    const patientName = document.getElementById("patientName").value;
    const appointmentDate = document.getElementById("appointmentDate").value;
    const appointmentTime = document.getElementById("appointmentTime").value;

    const info = doctorInfo[doctorName] || { city: "", fee: "", rating: "", gender: "" };

    const bookingData = {
        doctorName,
        patientName,
        appointmentDate,
        appointmentTime,
        doctorCity: info.city,
        doctorFee: info.fee,
        doctorRating: info.rating,
        doctorGender: info.gender
    };

    // Save booking data
    localStorage.setItem("bookingData", JSON.stringify(bookingData));

    // Redirect to summary page
    window.location.href = "booking_summery.html";
});
