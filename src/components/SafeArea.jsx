import { Component } from 'react'
import { whatsappLink } from '../lib'

/**
 * If a part of the site breaks in the visitor's browser, show a calm message with a way back in,
 * instead of a blank page. The rest of the visit is not lost: the bag and the wishlist are kept in the browser.
 */
export default class SafeArea extends Component {
  state = { broken: false }

  static getDerivedStateFromError() {
    return { broken: true }
  }

  componentDidCatch(error) {
    console.error('Bellmont: a part of the page failed', error)
  }

  render() {
    if (!this.state.broken) return this.props.children
    return (
      <main dir="auto" className="flex min-h-screen flex-col items-center justify-center gap-5 bg-cream px-6 text-center text-ink">
        <p className="font-serif text-[2rem] text-burgundy-deep">BELLMONT</p>
        <p className="max-w-md text-[1rem] leading-relaxed">
          صار خطأ بالصفحة. جرّب تحدّثها، وإذا ضلّ الخطأ احكي معنا على واتساب.
          <br />
          Something went wrong on this page. Try reloading it, or message us on WhatsApp.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button className="bg-burgundy px-6 py-3 text-cream" onClick={() => window.location.reload()}>
            حدّث الصفحة · Reload
          </button>
          <a className="border border-burgundy px-6 py-3 text-burgundy" href={whatsappLink('مرحبا بيلمونت!')} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
        </div>
      </main>
    )
  }
}
