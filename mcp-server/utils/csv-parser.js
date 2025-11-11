const csv = require('csv-parser');
const fs = require('fs');
const { Readable } = require('stream');

class CSVParser {
  /**
   * Parse CSV from file buffer or string
   * @param {Buffer|string} csvData - CSV data
   * @returns {Promise<Array>} Parsed rows
   */
  async parse(csvData) {
    const results = [];

    return new Promise((resolve, reject) => {
      let stream;

      if (Buffer.isBuffer(csvData)) {
        stream = Readable.from(csvData);
      } else if (typeof csvData === 'string') {
        stream = Readable.from([csvData]);
      } else {
        return reject(new Error('Invalid CSV data format'));
      }

      stream
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => resolve(results))
        .on('error', (error) => reject(error));
    });
  }

  /**
   * Map Apollo.io CSV to our Prospect format
   * Handles various column name variations
   */
  mapApolloCSV(row) {
    // Apollo.io common column names (case-insensitive)
    const getName = () => {
      return row['Name'] ||
             row['Full Name'] ||
             row['First Name'] && row['Last Name'] ? `${row['First Name']} ${row['Last Name']}` :
             row['first_name'] && row['last_name'] ? `${row['first_name']} ${row['last_name']}` :
             'Unknown';
    };

    const getEmail = () => {
      return row['Email'] ||
             row['Email Address'] ||
             row['email'] ||
             row['Work Email'] ||
             row['Personal Email'] ||
             null;
    };

    const getLocation = () => {
      return row['Location'] ||
             row['City'] ||
             row['State'] ||
             row['Country'] ||
             row['city'] && row['state'] ? `${row['City']}, ${row['State']}` :
             'United States';
    };

    const getCompany = () => {
      return row['Company'] ||
             row['Organization'] ||
             row['company'] ||
             row['Account Name'] ||
             null;
    };

    const getTitle = () => {
      return row['Title'] ||
             row['Job Title'] ||
             row['title'] ||
             row['Position'] ||
             null;
    };

    const getLinkedInUrl = () => {
      return row['LinkedIn URL'] ||
             row['LinkedIn Profile'] ||
             row['linkedin_url'] ||
             row['LinkedIn'] ||
             row['Linkedin Url'] ||
             null;
    };

    return {
      name: getName(),
      email: getEmail(),
      location: getLocation(),
      company: getCompany(),
      title: getTitle(),
      linkedinUrl: getLinkedInUrl(),
      source: 'apollo',
      status: 'new'
    };
  }

  /**
   * Import prospects from Apollo CSV
   */
  async importApolloCSV(csvData) {
    try {
      const rows = await this.parse(csvData);
      const prospects = rows
        .map(row => this.mapApolloCSV(row))
        .filter(p => p.email && p.email.includes('@')); // Only valid emails

      return {
        success: true,
        total: rows.length,
        imported: prospects.length,
        skipped: rows.length - prospects.length,
        prospects
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new CSVParser();
