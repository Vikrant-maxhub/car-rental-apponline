import React, { useState } from 'react';

function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = e => {
    e.preventDefault();
    setSubmitted(true);
    // Dummy submit logic
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="container py-5">
      <h2 className="mb-4">Contact Us</h2>
      <form onSubmit={handleSubmit} className="row g-3">
        <div className="col-md-6">
          <label className="form-label">Name</label>
          <input type="text" className="form-control" name="name" value={form.name} onChange={handleChange} required />
        </div>
        <div className="col-md-6">
          <label className="form-label">Email</label>
          <input type="email" className="form-control" name="email" value={form.email} onChange={handleChange} required />
        </div>
        <div className="col-md-6">
          <label className="form-label">Phone</label>
          <input type="tel" className="form-control" name="phone" value={form.phone} onChange={handleChange} required />
        </div>
        <div className="col-12">
          <label className="form-label">Message</label>
          <textarea className="form-control" name="message" rows="4" value={form.message} onChange={handleChange} required></textarea>
        </div>
        <div className="col-12">
          <button type="submit" className="btn btn-primary">Send Message</button>
        </div>
        {submitted && <div className="alert alert-success mt-3">Thank you! Your message has been sent.</div>}
      </form>
    </div>
  );
}

export default Contact;
