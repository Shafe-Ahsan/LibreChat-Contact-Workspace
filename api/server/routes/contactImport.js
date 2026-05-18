const express = require('express');
const csv = require('csv-parser');
const fs = require('fs');
const multer = require('multer');

const Contact = require('../../models/Contact');

const router = express.Router();

const upload = multer({
  dest: 'uploads/',
});

router.post(
  '/',
  upload.single('file'),
  async (req, res) => {

    try {

      if (!req.file) {
        return res.status(400).json({
          error: 'No file uploaded',
        });
      }

      const contacts = [];

      fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (data) => {

          try {

            const attributes = {};

            Object.keys(data).forEach((key) => {

              if (
                ![
                  'name',
                  'company',
                  'role',
                  'email',
                  'notes',
                ].includes(key)
              ) {
                attributes[key] = data[key];
              }
            });

            contacts.push({
              name: data.name || '',
              company: data.company || '',
              role: data.role || '',
              email: data.email || '',
              notes: data.notes || '',
              attributes,
            });

          } catch (err) {
            console.error('ROW ERROR:', err);
          }
        })
        .on('end', async () => {

          try {

            console.log(
              'TOTAL CONTACTS:',
              contacts.length
            );

            if (contacts.length === 0) {
              return res.status(400).json({
                error: 'No contacts found in CSV',
              });
            }

            await Contact.insertMany(contacts);

            res.json({
              success: true,
              imported: contacts.length,
            });

          } catch (err) {

            console.error(
              'MONGO INSERT ERROR:',
              err
            );

            res.status(500).json({
              error: 'Mongo insert failed',
            });
          }
        });

    } catch (err) {

      console.error(
        'IMPORT ERROR:',
        err
      );

      res.status(500).json({
        error: 'Import failed',
      });
    }
  }
);

module.exports = router;