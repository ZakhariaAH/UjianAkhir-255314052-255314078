module.exports = {
  errorHandler: (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    if (statusCode === 500) console.error(err);
    // Error tak terduga: jangan bocorkan detail ke pengguna
    const message = statusCode === 500 ? 'Terjadi kesalahan server.' : err.message;

    if (req.accepts('html')) {
      // JSON.stringify membungkus pesan dengan aman; karakter < diganti agar tidak bisa menyisipkan tag script
      const safe = JSON.stringify(message).replace(/</g, '\\u003c');
      return res.status(statusCode).send(`<script>alert(${safe}); window.history.back();</script>`);
    }
    res.status(statusCode).json({ status: 'error', message });
  }
};