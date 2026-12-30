import SwiftUI
import Capacitor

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
    }

    public override var childForStatusBarStyle: UIViewController? { web }
    public override var childForStatusBarHidden: UIViewController? { web }
    public override var childForHomeIndicatorAutoHidden: UIViewController? { web }
}
