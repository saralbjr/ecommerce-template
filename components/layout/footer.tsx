export function Footer() {
  return (
    <footer className="bg-card text-card-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="mt-12 pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground font-bold text-center justify-between items-center">
            © {new Date().getFullYear()} Caress&Flawless
          </p>
        </div>
      </div>
    </footer>
  );
}
