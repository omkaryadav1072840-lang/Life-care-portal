// Get combined booking data
const bookingData = JSON.parse(localStorage.getItem("bookingData"));

if (!bookingData) {
    alert("No booking data found!");
} else {
    const summaryCard = document.getElementById("summary-doctor");
    const appointmentDiv = document.getElementById("appointment-info");

    // Doctor logo
    const logo = bookingData.doctorGender === "male"
        ? "img/doctor.png"
        : "img/doctorine.png";

    // Show doctor info
    summaryCard.innerHTML = `
        <img src="${logo}" alt="${bookingData.doctorName}">
        <h3>${bookingData.doctorName}</h3>
        <p><strong>City:</strong> ${bookingData.doctorCity}</p>
        <p><strong>Fee:</strong> ₹${bookingData.doctorFee}</p>
        <p class="rating"><strong>Rating:</strong> ${bookingData.doctorRating} ★</p>
    `;

    // Show appointment info
    appointmentDiv.innerHTML = `
        <h3>Appointment Details</h3>
        <p><strong>Patient Name:</strong> ${bookingData.patientName}</p>
        <p><strong>Date:</strong> ${bookingData.appointmentDate}</p>
        <p><strong>Time:</strong> ${bookingData.appointmentTime}</p>
    `;

    // View location button
    const viewBtn = document.getElementById("view-location");
    if (viewBtn) {
        viewBtn.addEventListener("click", () => {
            window.open(`https://www.google.com/maps/search/${bookingData.doctorCity} hospital`, "_blank");
        });
    }
}
