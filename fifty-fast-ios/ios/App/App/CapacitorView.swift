import SwiftUI
import Capacitor
import WebKit

// The keyboard plugin makes room by shrinking the web view. SwiftUI sets the size of the view it is given again whenever it lays out the screen,
// which put the web view back under the keyboard. So SwiftUI gets a plain view that always fills the screen, and the web view lives inside it.
public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> ScreenViewController {
        ScreenViewController()
    }

    public func updateUIViewController(_ vc: ScreenViewController, context: Context) {}
}

public final class ScreenViewController: UIViewController {
    private let web = CAPBridgeViewController()
    private var page: NSKeyValueObservation?

    public override func viewDidLoad() {
        super.viewDidLoad()
        addChild(web)
        web.view.frame = view.bounds
        web.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]   // turning the phone keeps the room left for the keyboard
        view.backgroundColor = web.view.backgroundColor
        view.addSubview(web.view)
        web.didMove(toParent: self)
        // The page's own color shows around the keyboard's round corners too, light or dark.
        page = web.webView?.observe(\.underPageBackgroundColor, options: [.new]) { [weak self] web, _ in
            self?.view.backgroundColor = web.underPageBackgroundColor
        }
        if let webView = web.webView { feelNative(webView) }
        showLoading()
    }

    // The launch screen stays on top until native.js says that the start page is drawn, so nobody sees it half built.
    // native.js says it four seconds after the page is read, even if something is missing. So no word means that there is no page yet,
    // and this stays rather than an empty screen, for a minute at most.
    private var loading: UIView?
    private func showLoading() {
        guard let cover = UIStoryboard(name: "LaunchScreen", bundle: nil).instantiateInitialViewController()?.view else { return }
        cover.frame = view.bounds
        cover.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(cover)
        loading = cover
        web.webView?.configuration.userContentController.add(Drawn { [weak self] in self?.hideLoading() }, name: "drawn")
        DispatchQueue.main.asyncAfter(deadline: .now() + 60) { [weak self] in self?.hideLoading() }
    }

    private func hideLoading() {
        guard let cover = loading else { return }
        loading = nil
        UIView.animate(withDuration: 0.25, animations: { cover.alpha = 0 }, completion: { _ in cover.removeFromSuperview() })
    }

    // Capacitor turns off the spring at the end of a page, which makes scrolling feel stiff, and leaves out the swipe back from the left edge.
    // Each screen is a step in the page's history (app.js), so the swipe is the same one as in Safari.
    private func feelNative(_ webView: WKWebView) {
        webView.scrollView.bounces = true
        webView.configuration.userContentController.add(SwipeBack(), name: "swipeBack")
    }

    public override var childForStatusBarStyle: UIViewController? { web }
    public override var childForStatusBarHidden: UIViewController? { web }
    public override var childForHomeIndicatorAutoHidden: UIViewController? { web }
}

// native.js says when a swipe may go back: not during a question, where a finger on the map would end the round, and not over a pop-up.
private final class SwipeBack: NSObject, WKScriptMessageHandler {
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let webView = message.webView, let on = message.body as? Bool else { return }
        webView.allowsBackForwardNavigationGestures = on
        // The other edge would go forward, to a screen the player has left.
        for view in [webView, webView.scrollView] as [UIView] {
            for case let edge as UIScreenEdgePanGestureRecognizer in view.gestureRecognizers ?? [] where edge.edges == .right { edge.isEnabled = false }
        }
    }
}

// native.js says once that the start page is drawn.
private final class Drawn: NSObject, WKScriptMessageHandler {
    private let then: () -> Void
    init(_ then: @escaping () -> Void) { self.then = then }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) { then() }
}
