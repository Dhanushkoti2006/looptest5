export const siteConfig = {
  name: 'Loop & Love',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://loopandlove.in',
  tagline: 'Handmade with Love, Crafted to Last.',
  description: 'Handmade everlasting crochet flower bouquets, keychains, plush amigurumi, and bespoke artisanal gifts.',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'support@loopandlove.in',
  adminNotificationEmails: (
    process.env.ADMIN_NOTIFICATION_EMAILS ||
    process.env.ADMIN_NOTIFICATION_EMAIL ||
    'orders@loopandlove.in,loopandlove77@gmail.com'
  )
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean),
  emailSender: 'notifications@auth.loopandlove.in', // Verified Resend subdomain sender for transactional emails
  instagram: 'https://www.instagram.com/loop__nd__love?utm_source=ig_web_button_share_sheet&jplx=ZDNlZDc0MzIxNw==',
  instagramHandle: '@loop__nd__love',
  location: 'Tamil Nadu, India',
};
