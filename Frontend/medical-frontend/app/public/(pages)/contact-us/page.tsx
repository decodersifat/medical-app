import ContactUsPageClient from "./_components/contact-us-page-client";

const contactInfo = {
  campusTitle: process.env.INVOICE_SUPPLIER_TITLE ?? "Main Campus",
  campusAddressLine1: process.env.INVOICE_SUPPLIER_ADDRESS_LINE1 ?? "7929 Brookriver Rd,",
  campusAddressLine2: [process.env.INVOICE_SUPPLIER_CITY ?? "Dallas", process.env.INVOICE_SUPPLIER_STATE ?? "TX"].join(", "),
  phoneTitle: process.env.INVOICE_SUPPLIER_PHONE_TITLE ?? "Phone Support",
  phoneNumber: process.env.INVOICE_SUPPLIER_PHONE ?? "+1 (555) 012-3456",
  phoneMeta: process.env.INVOICE_SUPPLIER_PHONE_META ?? "Mon-Fri, 8am - 6pm EST",
  emailTitle: process.env.INVOICE_SUPPLIER_EMAIL_TITLE ?? "Email",
  emailAddress: process.env.INVOICE_SUPPLIER_EMAIL ?? "support@simcenter.edu",
};

const contactInformationLabel =
  process.env.CONTACT_INFORMATION_LABEL ?? "CONTACT INFORMATION";

export default function ContactPage() {
  return (
    <ContactUsPageClient
      contactInformationLabel={contactInformationLabel}
      contactInfo={contactInfo}
    />
  );
}