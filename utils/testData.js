function toLocalIsoDate(date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

const rangeStart = new Date();
rangeStart.setDate(rangeStart.getDate() + 1);
const rangeEnd = new Date(rangeStart);
rangeEnd.setDate(rangeEnd.getDate() + 1);

const testData = {
  textboxes: {
    name: 'QA Tester',
    email: 'qa@example.test',
    phone: '1234567890',
    address: 'Automation test address',
  },
  days: ['monday', 'wednesday', 'friday'],
  country: 'canada',
  colors: ['blue', 'white'],
  dateRange: {
    start: toLocalIsoDate(rangeStart),
    end: toLocalIsoDate(rangeEnd),
  },
  singleFile: {
    name: 'single-upload.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Single file upload sample'),
  },
  multipleFiles: [
    {
      name: 'first-upload.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('First file upload sample'),
    },
    {
      name: 'second-upload.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('Second file upload sample'),
    },
  ],
};

module.exports = { testData };
