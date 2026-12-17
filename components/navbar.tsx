import { JSX, useState, useEffect } from 'react';
import Link from 'next/link';

// Hidden for now (pages still exist): /topics, /understanding-reform, /research.
// The logo links home.
const NAV_LINKS = [
    { href: '/articles', label: 'Posts' },
    { href: '/subscribe', label: 'Subscribe' },
    { href: '/search', label: 'Search' },
];

/**
 * Navbar component for the Reform in Focus website.
 * Provides navigation links to various sections of the site.
 * Includes responsive hamburger menu for mobile devices.
 *
 * @returns {JSX.Element} The rendered Navbar component.
 */
export default function Navbar(): JSX.Element {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const toggleMobileMenu = () => {
        setMobileMenuOpen(!mobileMenuOpen);
    };

    const closeMobileMenu = () => {
        setMobileMenuOpen(false);
    };

    // Close mobile menu on Escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && mobileMenuOpen) {
                closeMobileMenu();
            }
        };

        if (mobileMenuOpen) {
            document.addEventListener('keydown', handleEscape);
            return () => document.removeEventListener('keydown', handleEscape);
        }
    }, [mobileMenuOpen]);

    return (
        <>
            <a href="#main-content" className="skip-to-content">
                Skip to main content
            </a>
            <nav aria-label="Main navigation" id='site-nav'>
                <div className="container">
                <div className="nav-container">
                    <Logo />

                    {/* Desktop Navigation */}
                    <ul className="nav-links">
                        {NAV_LINKS.map(({ href, label }) => (
                            <li key={href}><Link href={href}>{label}</Link></li>
                        ))}
                    </ul>

                    {/* Mobile Hamburger Button */}
                    <button
                        className={`hamburger ${mobileMenuOpen ? 'active' : ''}`}
                        onClick={toggleMobileMenu}
                        aria-label="Toggle mobile menu"
                        aria-expanded={mobileMenuOpen}
                    >
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="mobile-menu">
                        <ul className="mobile-nav-links">
                            {NAV_LINKS.map(({ href, label }) => (
                                <li key={href}><Link href={href} onClick={closeMobileMenu}>{label}</Link></li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </nav>
        </>
    );
}

const Logo = () => {
    return (
        <Link href="/" className="logo">
            <div className="logo-text">Reform in Focus</div>
        </Link>
    );
}
