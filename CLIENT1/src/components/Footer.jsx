import React from 'react'
export default function Footer(){
  return (
    <footer>
      <div className="container">
        <div className="footer-grid">
          <div className="footer-about">
            <div className="footer-logo">Sona.</div>
            <p>We inspire and reach millions of travelers across 90 local websites.</p>
            <div className="footer-social-links"><a href="#">FB</a><a href="#">TW</a><a href="#">IG</a></div>
          </div>
          <div className="footer-contact"><h5 className="footer-title">Contact Us</h5><p>(12) 345 67890</p><p>info.colorlib@gmail.com</p><p>856 Cordia Extension Apt. 356, Lake, United State</p></div>
          <div className="footer-newsletter"><h5 className="footer-title">New Latest</h5><p>Get the latest updates and offers.</p><input className="footer-email-input" placeholder="Email" /><button className="footer-subscribe-btn">Subscribe</button></div>
        </div>
        <div className="footer-bottom">Copyright &copy;2025 All rights reserved | This template is made with ♥ by Colorlib</div>
      </div>
    </footer>
  )
}
