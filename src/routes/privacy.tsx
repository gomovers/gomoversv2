import { createFileRoute, Link } from "@tanstack/react-router";
import { SeoLayout, SITE } from "@/components/SeoLayout";

/**
 * Privacy policy. Every statement here must stay true: when a service that receives customer
 * data is added or removed (web, panel or bot), or the deletion period changes, update this
 * page and LAST_UPDATED.
 */
const LAST_UPDATED = "30 December 2026";

const URL = `${SITE}/privacy`;
const TITLE = "Privacy Policy | GoMovers";
const DESCRIPTION =
  "What personal information GoMovers collects, why we collect it, who we share it with, and how to see, correct or delete yours.";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: Privacy,
});

const link = "font-semibold text-primary underline underline-offset-2 hover:text-brand";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-extrabold text-primary">{title}</h2>
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </section>
  );
}

function List({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

const B = ({ children }: { children: React.ReactNode }) => (
  <strong className="font-semibold text-primary">{children}</strong>
);

const Email = () => (
  <a href="mailto:contact@gomovers.com.au" className={link}>
    contact@gomovers.com.au
  </a>
);

const Out = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
    {children}
  </a>
);

function Privacy() {
  return (
    <SeoLayout>
      <article className="max-w-3xl leading-relaxed text-foreground">
        <nav className="text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary">Home</Link> · Privacy Policy
        </nav>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: {LAST_UPDATED}</p>
        <p className="mt-6">
          GoMovers is a trading name of KOELLER SCHULZ PTY LTD (ABN 35 699 161 629). This policy
          explains what personal information we collect, why we collect it and who we share it with.
        </p>

        <Section title="What we collect">
          <List
            items={[
              <><B>Your contact details:</B> name, mobile number and email.</>,
              <><B>Your move:</B> pick-up and drop-off addresses, home size, preferred date, stairs, lifts or parking, and any items you tell us about.</>,
              <><B>Our conversations:</B> messages you send us by website chat, SMS, email, WhatsApp, Facebook, Instagram or Airtasker, and any photos you send.</>,
              <><B>Your booking and payments:</B> job times, amounts, deposits and payment records. Stripe handles online card payments. We never see or store your full card number.</>,
              <><B>Your visit to our website:</B> pages viewed, clicks, device and browser type, approximate location and IP address, collected by the tools listed under “Cookies and website tools”.</>,
            ]}
          />
          <p>
            Most of this comes directly from you. We may also receive your details from Airtasker,
            from a Facebook or Instagram form you fill in, or from someone who books a move for you.
          </p>
          <p>
            You can choose not to give us some details, but we may not be able to quote or complete
            your move without them.
          </p>
        </Section>

        <Section title="Why we use it">
          <List
            items={[
              "To prepare your quote, take your booking and complete your move.",
              "To contact you about your quote, booking or payment, and to ask for a review after your move, including by automatic SMS or email.",
              "To send you our free moving guide, if you ask for it.",
              "To take payments, issue refunds and keep business and tax records.",
              "To handle questions, complaints and damage claims.",
              "To understand how people use our website and measure our advertising.",
            ]}
          />
          <p>
            If you do not want follow-up messages or review requests, reply STOP to our SMS or
            contact us.
          </p>
        </Section>

        <Section title="Who we share it with">
          <p>We do not sell your personal information. We share only what is needed with:</p>
          <List
            items={[
              <><B>Our crew,</B> who need your name, phone number, addresses and job details to do the move.</>,
              <><B>Companies that run our systems:</B> Supabase (database), Cloudflare (website), Google (calendar and analytics), Resend (email), ClickSend (SMS), Telegram and WhatsApp (messages with our team and customers), Stripe and Revolut (payments), and Anthropic (AI that helps our team read messages and documents).</>,
              <><B>Meta and Airtasker,</B> when you contact us or book through them. Meta also receives website activity, as explained below.</>,
              <><B>Insurers, advisers or authorities,</B> when needed for a claim or required by law.</>,
            ]}
          />
          <p>
            Our main database is in Sydney. Some of these companies store or handle information
            outside Australia, including in the United States and other countries where they operate.
          </p>
        </Section>

        <Section title="Cookies and website tools">
          <List
            items={[
              <><B>Google Analytics</B> uses cookies to show us which pages people visit and whether they send a quote request, call us or open WhatsApp. We do not send Google Analytics your name, phone number, email or address. Read <Out href="https://policies.google.com/technologies/partner-sites">how Google uses information from sites that use its services</Out>, or <Out href="https://tools.google.com/dlpage/gaoptout">turn off Google Analytics in your browser</Out>.</>,
              <><B>Meta Pixel</B> uses cookies to tell us whether our Facebook and Instagram ads work. You can change your ad preferences in your Facebook or Instagram settings.</>,
              <><B>Cloudflare</B> measures website speed and visits.</>,
            ]}
          />
          <p>
            Google Analytics and Meta Pixel do not run on your private booking page. You can also
            block or delete cookies in your browser, and our website will still work.
          </p>
        </Section>

        <Section title="How we protect and keep it">
          <p>
            We limit access to people who need it for their work, and our website uses an encrypted
            connection. No system is completely secure.
          </p>
          <p>
            We keep booking and payment records for at least five years for tax purposes. We keep
            quote requests that do not become a booking for up to two years. After that, we delete
            the information or remove anything that identifies you.
          </p>
        </Section>

        <Section title="See, correct or delete your information">
          <p>
            Email <Email /> to ask for a copy of your information, correct it or ask us to delete
            it. We may need to confirm who you are first. We may have to keep some records by law,
            and we will tell you if that applies.
          </p>
        </Section>

        <Section title="Complaints">
          <p>
            If you are unhappy with how we handled your information, please email us first. We will
            reply within 30 days. If you are not satisfied with our answer, you can contact the{" "}
            <Out href="https://www.oaic.gov.au/privacy/privacy-complaints">
              Office of the Australian Information Commissioner
            </Out>
            .
          </p>
        </Section>

        <Section title="Contact us">
          <p>
            GoMovers, KOELLER SCHULZ PTY LTD
            <br />
            Unit 3/26 William St, Mermaid Beach QLD 4218
            <br />
            <Email />
            <br />
            <a href="tel:0452261274" className={link}>0452 261 274</a>
          </p>
        </Section>

        <Section title="Changes">
          <p>
            We may update this policy. The latest version will always be on this page, with the
            date at the top.
          </p>
        </Section>
      </article>
    </SeoLayout>
  );
}
