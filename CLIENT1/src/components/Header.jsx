import React from "react";
export default function Header(){
  return (
    <header>
      <div className="container">
        <div className="header-top">
          <div className="header-top-left"><span>📞 (12) 345 67890</span><span>✉ info.colorlib@gmail.com</span></div>
          <div className="header-top-right"><div className="social-links"><a href="#">FB</a><a href="#">TW</a><a href="#">IG</a></div><a href="#bookings-admin-public" className="booking-btn">BOOKING NOW</a></div>
        </div>
        <nav>
          <a href="#" className="logo">Sona.</a>
          <ul>
            <li><a href="#" className="active">Home</a></li>
            <li><a href="#about-us">About Us</a></li>
            <li><a href="#contact-us">Contact Us</a></li>
            <li><a href="#admin-login">Admin</a></li>
          </ul>
        </nav>
      </div>
    </header>
  )
}