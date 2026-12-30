UPDATE portfolio_items SET
    title = 'OCCASSIA | Event Guest Management',
    project_type = 'WEBSITE', live_url = 'https://occassia.vercel.app/',
    preview_image_url = '/occassia-preview.jpg', use_screenshot = FALSE,
    completed_date = 'Ongoing',
    summary = 'Organize guest lists, check people in at multiple gates and follow live attendance at weddings and events.',
    full_description = '<p>Occassia brings event organizers and entrance teams into one workspace. It is designed for weddings, venues and events where several guests may arrive at different entrances at once.</p>
<h3>Before the doors open</h3><p>Organizers set up the venue, define entry gates and group guests into tiers. They can import a guest list, manage guest cards and keep the event in draft until the entrance team is ready.</p>
<h3>At the gate</h3><p>Once the event is active, staff can verify a guest with a tap and record their arrival. As guests enter through different gates, organizers can follow the live attendance count without collecting separate paper lists.</p>',
    updated_at = NOW()
WHERE slug = 'occassia-event-platform' AND deleted_at IS NULL;

UPDATE portfolio_items SET
    title = 'CPAY | Contactless Payments',
    project_type = 'WEBSITE', live_url = 'https://tappay-self.vercel.app/login',
    preview_image_url = '/cpay-preview.jpg', use_screenshot = FALSE,
    completed_date = 'Ongoing',
    summary = 'A wallet platform for NFC payments at the counter, with real-time balances and activity for institutions.',
    full_description = '<p>CPAY connects customers and institutions through a digital wallet. Customers use a contactless card to pay at a participating counter, while the institution can follow payment activity as it happens.</p>
<h3>How a tap works</h3><p>At checkout, the customer holds their card near the reader. Near-field communication (NFC) lets the reader communicate with the card over a short distance. The customer can pay without handing over cash or entering card details at the counter.</p>
<h3>Wallet access and activity</h3><p>Customers sign in to access their wallet. Institutions can check current balances and review activity in real time, helping staff track payments during the day. The project link opens the CPAY sign-in page.</p>',
    updated_at = NOW()
WHERE slug = 'cpay-payment-platform' AND deleted_at IS NULL;
