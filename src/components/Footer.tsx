const Footer = () => (
  <footer className="border-t bg-muted/50 py-8">
    <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-center text-sm text-muted-foreground md:text-left">
      <div className="space-y-1">
        <p>© {new Date().getFullYear()} AI Learning Activity Repository</p>
        <p>Supported by a Louisiana Tech University Just Business Grant.</p>
      </div>
      <a
        href="mailto:craig@AIGoesToCollege.com"
        className="text-primary hover:underline"
      >
        Contact / Support: craig@AIGoesToCollege.com
      </a>
    </div>
  </footer>
);

export default Footer;
