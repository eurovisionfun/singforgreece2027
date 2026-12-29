# Sing for Greece LIVE (δοκιμή)

Η ζωντανή σελίδα για τους αναγνώστες του eurovisionfun.com, με δοκιμαστικά ονόματα.

| Αρχείο | Τι κάνει |
| --- | --- |
| `index.html`, `viewer.js` | η σελίδα του θεατή |
| `control.html`, `control.js` | η σελίδα του χειριστή, ανοίγει σε υπολογιστή |
| `net.js` | η μεταφορά των μηνυμάτων ανάμεσα στις δύο σελίδες |
| `cut.js`, `qr.js`, `supabase.js` | αφαίρεση φόντου, QR, βιβλιοθήκη σύνδεσης |

## Πώς μπαίνει σε άλλο site

Μόνο με iframe. Καμία γραμμή JavaScript δεν τρέχει μέσα στο site που τη φιλοξενεί.

```html
<iframe src="https://eurovisionfun.github.io/singforgreece2027/live/"
        title="Sing for Greece 2027 LIVE" allow="screen-wake-lock; autoplay; fullscreen"
        sandbox="allow-scripts allow-same-origin allow-popups"
        referrerpolicy="no-referrer"
        style="width:100%;height:min(860px,92vh);border:0;border-radius:16px"></iframe>
```

Η σελίδα φορτώνει από άλλο domain, οπότε ο browser την κρατάει χωριστά: δεν διαβάζει cookies, περιεχόμενο ή συνδέσεις του site.

## Δεδομένα

- Δεν ζητάει όνομα, email ή σύνδεση και δεν βάζει cookies.
- Κάθε συσκευή έχει έναν τυχαίο αριθμό στο δικό της localStorage, ώστε να μετράει μία ψήφος ανά σκηνή.
- Στον κώδικα υπάρχει μόνο το δημόσιο (publishable) κλειδί. Κανένα μυστικό κλειδί.
- Ένα Content Security Policy ορίζει από πού επιτρέπεται να φορτώσει κάτι. Scripts φορτώνουν μόνο από τον ίδιο φάκελο.
- Ό,τι κείμενο έρχεται από το control γίνεται escape πριν εμφανιστεί.
