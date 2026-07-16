import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t bg-muted/40 mt-auto">
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              MicroFin platform. We provide accessible financing solutions
              compliant with Islamic Sharia principles.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/process" className="hover:text-primary transition-colors">
                  How to Apply
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-primary transition-colors">
                  Products & Projects
                </Link>
              </li>
            
              <li>
                <Link href="/contact" className="hover:text-primary transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-primary transition-colors">
                  Sign in via Sudapass
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Contact Us</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Phone: +249 123 456 789</li>
              <li>Email: info@almotaman.sd</li>
              <li>Khartoum, Sudan</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t text-center text-sm text-muted-foreground">
          All rights reserved &copy; {new Date().getFullYear()}
        </div>
      </div>
    </footer>
  );
}
