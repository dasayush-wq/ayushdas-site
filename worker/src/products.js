// What can be sold, and for how much. The SERVER price always wins: the browser
// only sends a product id, so nobody can change the price from the page.
//
// To sell a product: upload its PDF to the private KV namespace (binding PDFS) under `r2Key`,
// fill in the real title/price, and set `live: true`.
// Keep titles/prices in sync with assets/pdfs.js (that file is display only).
// Product ids must not contain an underscore or hyphen (the order reference is product_lang_random).
export const PRODUCTS = {
  cheatsheet: {
    title: { es: '36 hábitos para dejar de traducir del español', en: '36 Habits to Stop Translating from Spanish' },
    price: 990, // CLP, whole pesos
    r2Key: 'cheatsheet.pdf',
    filename: 'English-Frameworks-Cheat-Sheet.pdf',
    live: false, // set true only after cheatsheet.pdf is uploaded to the PDFS KV namespace
  },
  email: {
    title: { es: 'El kit de inglés para negocios', en: 'The Business English Toolkit' },
    price: 15000, // CLP, whole pesos
    r2Key: 'email.pdf',
    filename: 'English-Frameworks-Email-Toolkit.pdf',
    live: true, // TEST PERIOD: only reachable from ayushdas.com while the site's API is empty; sandbox token only
  },
  meetings: {
    title: { es: 'Pack de frases para reuniones', en: 'Meeting Phrases Pack' },
    price: 4999,
    r2Key: 'meetings.pdf',
    filename: 'English-Frameworks-Meeting-Phrases.pdf',
    live: false,
  },
  interview: {
    title: { es: 'Guía de respuestas para entrevistas', en: 'Interview Answers Guide' },
    price: 4999,
    r2Key: 'interview.pdf',
    filename: 'English-Frameworks-Interview-Answers.pdf',
    live: false,
  },
};
