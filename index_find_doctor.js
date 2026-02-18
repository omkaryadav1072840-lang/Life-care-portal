// Demo doctor profiles with gender
const doctors = [
    {name: "Dr. Susheela Verma", city: "Deoria", rating: 4.5, fee: 1000, gender: "female"},
    {name: "Dr. Omkar Yadav", city: "Gorakhpur", rating: 4.9, fee: 1500, gender: "male"},
    {name: "Dr. Sakshi Singh", city: "Lucknow", rating: 4.8, fee: 300, gender: "female"},
    {name: "Dr. Manish Patel", city: "Ayodhya", rating: 4.1, fee: 400, gender: "male"},
    {name: "Dr. Neha Verma", city: "Delhi", rating: 2.8, fee: 150, gender: "female"},
    {name: "Dr. Satwik Kapoor", city: "Noida", rating: 2.7, fee: 100, gender: "male"},
    {name: "Dr. Pallavi Singh", city: "Gorakhpur", rating: 4.2, fee: 800, gender: "female"},
    {name: "Dr. Vikas Iyer", city: "Deoria", rating: 3.3, fee: 350, gender: "male"},
    {name: "Dr. Kavita Malhotra", city: "Lucknow", rating: 4.4, fee: 600, gender: "female"},
    {name: "Dr. Ansh Pandey", city: "Goa", rating: 4.6, fee: 650, gender: "male"},
    {name: "Dr. Meera Yadav", city: "Chennai", rating: 4.0, fee: 500, gender: "female"},
    {name: "Dr. Arjun Singh", city: "Kolkata", rating: 4.3, fee: 550, gender: "male"},
    {name: "Dr. Saniya Mirza", city: "Noida", rating: 4.5, fee: 700, gender: "female"},
    {name: "Dr. Karan Tiwari", city: "Lucknow", rating: 4.1, fee: 400, gender: "male"},
    {name: "Dr. Richa Pandey", city: "Mumbai", rating: 4.2, fee: 450, gender: "female"},
];

function displayDoctors(list) {
    const container = document.getElementById("doctor-list");
    container.innerHTML = ""; 

    list.forEach(doc => {
        const card = document.createElement("div");
        card.className = "doctor-card";

        // Choose logo based on gender
        let logo = doc.gender === "male" 
            ? "img/doctor.png" // male doctor logo
            : "img/doctorine.png"; // female doctor logo

        // Doctor card HTML
        card.innerHTML = `
            <img src="${logo}" alt="${doc.name}">
            <h3>${doc.name}</h3>
            <p>City: ${doc.city}</p>
            <p>Fee: ₹${doc.fee}</p>
            <p class="rating">Rating: ${doc.rating} ★</p>
            <button class="book-btn">Book Appointment</button>
        `;

        // Add click event to "Book Appointment" button
        card.querySelector(".book-btn").addEventListener("click", () => {
            // Save selected doctor info in localStorage
            localStorage.setItem("selectedDoctor", JSON.stringify(doc));
            // Redirect to appointment page
            window.location.href = "doctor_appoiment.html";
        });

        container.appendChild(card);
    });
}

function filterDoctors() {
    const name = document.getElementById("searchName").value.toLowerCase();
    const city = document.getElementById("searchCity").value.toLowerCase();

    const filtered = doctors.filter(doc => 
        doc.name.toLowerCase().includes(name) &&
        doc.city.toLowerCase().includes(city)
    );

    displayDoctors(filtered);
}

function resetSearch() {
    document.getElementById("searchName").value = "";
    document.getElementById("searchCity").value = "";
    displayDoctors(doctors);
}

// Initial display
displayDoctors(doctors);
