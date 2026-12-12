import Link from "next/link";

interface HeaderProps {
  currentUser: any; // type this later from your user schema
}

export default function Header({ currentUser }: HeaderProps) {
  return (
    <header className="px-header">
      <div className="px-header-in">
        <Link href="/" className="px-logo">
          <span className="px-logo-mark" aria-hidden="true" />
          GitTix
        </Link>

        <nav className="px-nav" aria-label="Main">
          <Link href="/">Browse</Link>
          <Link href="/orders">My orders</Link>
        </nav>

        <form className="px-hsearch" action="/">
          <input
            name="q"
            placeholder="Search assets"
            aria-label="Search assets"
          />
        </form>

        <div className="px-hright">
          {currentUser ? (
            <Link
              href="/auth/signout"
              className="px-btn px-btn-ghost px-btn-sm"
            >
              Sign out
            </Link>
          ) : (
            <>
              <Link
                href="/auth/signin"
                className="px-btn px-btn-ghost px-btn-sm"
              >
                Sign in
              </Link>
              <Link href="/auth/signup" className="px-btn px-btn-sm">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
