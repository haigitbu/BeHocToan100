import UIKit
import WebKit
import AVFoundation

private final class WeakScriptMessageHandler: NSObject, WKScriptMessageHandler {
    weak var delegate: WKScriptMessageHandler?
    init(delegate: WKScriptMessageHandler) {
        self.delegate = delegate
    }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        delegate?.userContentController(userContentController, didReceive: message)
    }
}

final class ViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
    private var webView: WKWebView!
    private let speechSynthesizer = AVSpeechSynthesizer()

    override var prefersStatusBarHidden: Bool { true }

    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .all }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.74, green: 0.91, blue: 0.99, alpha: 1.0)
        configureAudioSession()
        configureWebView()
        loadLocalApp()
    }

    private func configureAudioSession() {
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try session.setActive(true)
        } catch {
            // Bỏ qua nếu hệ thống chưa cho phép kích hoạt ngay
        }
    }

    private func configureWebView() {
        let userContentController = WKUserContentController()
        let weakHandler = WeakScriptMessageHandler(delegate: self)
        userContentController.add(weakHandler, name: "tts")
        userContentController.add(weakHandler, name: "haptic")

        let config = WKWebViewConfiguration()
        config.userContentController = userContentController
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.preferences.setValue(true, forKey: "allowFileAccessFromFileURLs")

        webView = WKWebView(frame: view.bounds, configuration: config)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.navigationDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = view.backgroundColor
        webView.scrollView.bounces = false
        webView.scrollView.isScrollEnabled = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.showsVerticalScrollIndicator = false
        webView.scrollView.showsHorizontalScrollIndicator = false

        view.addSubview(webView)
    }

    private func loadLocalApp() {
        guard let indexURL = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "www") else {
            let fallbackHTML = """
            <html><body style="font-family:-apple-system;padding:40px;text-align:center;">
            <h2>Không tìm thấy thư mục www trong gói ứng dụng</h2>
            </body></html>
            """
            webView.loadHTMLString(fallbackHTML, baseURL: nil)
            return
        }
        let wwwDir = indexURL.deletingLastPathComponent()
        webView.loadFileURL(indexURL, allowingReadAccessTo: wwwDir)
    }

    // MARK: - WKScriptMessageHandler (Cầu nối Giọng đọc Tiếng Việt & Rung phản hồi)
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any] else { return }

        if message.name == "tts" {
            if let shouldStop = body["stop"] as? Bool, shouldStop {
                speechSynthesizer.stopSpeaking(at: .immediate)
                return
            }
            guard let text = body["text"] as? String, !text.isEmpty else { return }
            let lang = (body["lang"] as? String) ?? "vi-VN"

            if speechSynthesizer.isSpeaking {
                speechSynthesizer.stopSpeaking(at: .immediate)
            }
            let utterance = AVSpeechUtterance(string: text)
            utterance.voice = selectYoungFemaleVietnameseVoice(lang: lang)
            utterance.rate = 0.50
            utterance.pitchMultiplier = 1.18
            utterance.volume = 1.0
            speechSynthesizer.speak(utterance)
            return
        }

        if message.name == "haptic" {
            let kind = (body["kind"] as? String) ?? "light"
            switch kind {
            case "success":
                let gen = UINotificationFeedbackGenerator()
                gen.notificationOccurred(.success)
            case "warning":
                let gen = UINotificationFeedbackGenerator()
                gen.notificationOccurred(.warning)
            default:
                let gen = UIImpactFeedbackGenerator(style: .light)
                gen.impactOccurred()
            }
        }
    }

    private func selectYoungFemaleVietnameseVoice(lang: String) -> AVSpeechSynthesisVoice? {
        let viVoices = AVSpeechSynthesisVoice.speechVoices().filter {
            $0.language.lowercased().hasPrefix("vi")
        }
        // Ưu tiên giọng nữ Linh chất lượng cao (Enhanced) nếu iPad có cài sẵn
        if let enhanced = viVoices.first(where: { $0.quality == .enhanced }) {
            return enhanced
        }
        if let linh = viVoices.first(where: { $0.name.lowercased().contains("linh") }) {
            return linh
        }
        return viVoices.first ?? AVSpeechSynthesisVoice(language: lang)
    }

    deinit {
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "tts")
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "haptic")
    }
}
