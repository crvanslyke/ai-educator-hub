const Footer = () => (
  <footer className="border-t bg-muted/50 py-8">
    <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
      <p>© {new Date().getFullYear()} AI Goes to College: Learning Lab</p>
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
