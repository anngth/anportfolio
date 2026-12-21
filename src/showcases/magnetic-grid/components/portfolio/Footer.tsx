import { siteContent } from "../../../../content";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-border">
      <div className="max-w-6xl mx-auto px-6 py-8 pb-24 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-xs text-muted-foreground">
          © {currentYear} {siteContent.profile.name}. All rights reserved.
        </p>

        <p className="text-xs text-muted-foreground">
          Built with precision.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
