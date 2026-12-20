document.addEventListener("DOMContentLoaded", function () {
  var SUPPORT_EMAIL = "support@opentango.org";

  // The dropdown shows these topics in this order. The email subject is
  // "[tag] subject", or "[tag] label" when a topic has no subject.
  var TOPICS = [
    {
      id: "question",
      label: "Ask a question about the app",
      tag: "QUESTION",
      hint: "Ask us anything about how Connectango works: rides, rooms, hosting, or trust and verification."
    },
    {
      id: "beta",
      label: "Join the private beta at Valentango",
      tag: "BETA",
      hint: "Tell us your name and whether you're attending Valentango 2027. We'll send the invitation to the email address you send this from, so let us know if you'd prefer a different one."
    },
    {
      id: "host",
      label: "Become a host",
      tag: "HOST",
      hint: "Tell us your name and email address, and we'll send you an invitation link to join as a host."
    },
    {
      id: "account",
      label: "Get help with my account",
      tag: "ACCOUNT",
      hint: "Tell us the name and email address on your account and what you need help with, such as signing in, updating your details, or deleting your account."
    },
    {
      id: "app-problem",
      label: "Report a problem with the app",
      tag: "APP PROBLEM",
      hint: "Describe what you were doing, what happened, and what you expected to happen. Please include your device, its operating system version, and the app version if you know it.",
      // Shown instead when the app passed its version, platform or OS version.
      hintFromApp: "Describe what you were doing, what happened, and what you expected to happen. We'll add your app version and system details automatically."
    },
    {
      id: "feedback",
      label: "Share feedback or suggest a feature",
      tag: "FEEDBACK",
      hint: "Tell us what you like, what could be better, or what you'd like Connectango to do. If you're suggesting a feature, tell us the situation where it would help you."
    },
    {
      id: "member-report",
      label: "Report a problem with a member",
      tag: "MEMBER REPORT",
      hint: "Tell us the member's name, the event or arrangement involved, when it happened, and what happened. We handle reports confidentially. <strong>If you are in immediate danger, contact local emergency services.</strong> Connectango is not an emergency response service."
    },
    {
      id: "security",
      label: "Report a privacy or security concern",
      tag: "SECURITY",
      hint: "Describe the concern, how you came across it, and any steps to reproduce it. Please don't include passwords or other sensitive details in your message."
    },
    {
      id: "event",
      label: "Add or suggest an event to Connectango",
      tag: "EVENT",
      subject: "Request to add an event to Connectango",
      hint: "Tell us the event's name, city, country, dates, and website, and whether you're the organizer."
    },
    {
      id: "other",
      label: "Other",
      tag: "OTHER",
      hint: "Tell us what's on your mind and we'll get back to you."
    }
  ];

  var form = document.getElementById("contact-form");
  var typeSelect = document.getElementById("message-type");
  var hint = document.getElementById("message-hint");
  var message = document.getElementById("message");
  var error = document.getElementById("form-error");

  if (!form) {
    return;
  }

  var TYPES = {};
  TOPICS.forEach(function (topic) {
    TYPES[topic.id] = topic;
    var option = document.createElement("option");
    option.value = topic.id;
    option.textContent = topic.label;
    typeSelect.appendChild(option);
  });

  function showError(text) {
    error.textContent = text;
    error.hidden = false;
  }

  function showHint() {
    var type = TYPES[typeSelect.value];
    if (type) {
      hint.innerHTML = (hasSystemInfo && type.hintFromApp) || type.hint;
      hint.hidden = false;
    } else {
      hint.hidden = true;
    }
    error.hidden = true;
  }

  typeSelect.addEventListener("change", showHint);

  // Link parameters, all optional:
  //   topic             opens with that topic chosen, e.g. contact.html?topic=host.
  //                     Without one, the private beta topic is chosen.
  //   userId            the member's Connectango user ID
  //   memberId          the user ID of the member being reported
  //   appVersion        the Connectango app version, e.g. 1.4.2
  //   platform          iOS, Android or Web
  //   osVersion         the operating system version, e.g. 18.1
  // The app passes these when a member contacts us from the app; all but
  // topic are added at the end of the email, in this order.
  var params = new URLSearchParams(window.location.search);

  var DETAILS = [
    { param: "userId", label: "User ID" },
    { param: "memberId", label: "Member ID" },
    { param: "appVersion", label: "App version", system: true },
    { param: "platform", label: "Platform", system: true },
    { param: "osVersion", label: "OS version", system: true }
  ];

  // Keep only short, plain values so a link can't put arbitrary text in the email.
  function cleanParam(name) {
    var value = (params.get(name) || "").trim();
    return /^[\w .()+\-]{1,40}$/.test(value) ? value : "";
  }

  var appInfo = [];
  var hasSystemInfo = false;
  DETAILS.forEach(function (detail) {
    var value = cleanParam(detail.param);
    if (value) {
      appInfo.push(detail.label + ": " + value);
      if (detail.system) {
        hasSystemInfo = true;
      }
    }
  });

  if (appInfo.length) {
    var note = document.getElementById("app-info");
    note.textContent = "We'll add these details to your message: " + appInfo.join(", ") + ".";
    note.hidden = false;
  }

  var DEFAULT_TOPIC = "beta";
  var preset = params.get("topic");
  typeSelect.value = TYPES.hasOwnProperty(preset) ? preset : DEFAULT_TOPIC;
  showHint();

  message.addEventListener("input", function () {
    error.hidden = true;
  });

  // Returns the email's subject and body, or null after showing an error.
  function readMessage() {
    var type = TYPES[typeSelect.value];
    var body = message.value.trim();

    if (!type) {
      showError("Please choose what your message is about.");
      typeSelect.focus();
      return null;
    }
    if (!body) {
      showError("Please write your message.");
      message.focus();
      return null;
    }

    if (appInfo.length) {
      body += "\n\n---\n" + appInfo.join("\n");
    }

    return {
      subject: "[" + type.tag + "] " + (type.subject || type.label),
      body: body
    };
  }

  // Send: opens the visitor's default email app.
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var email = readMessage();
    if (!email) {
      return;
    }
    window.location.href =
      "mailto:" + SUPPORT_EMAIL +
      "?subject=" + encodeURIComponent(email.subject) +
      "&body=" + encodeURIComponent(email.body);
  });

  // Send with Gmail: opens a Gmail draft with no setup needed. On a phone it
  // opens the Gmail app, where the visitor is already signed in; on a
  // computer, or if the app isn't installed, it opens Gmail in the browser.
  var ua = navigator.userAgent;
  var isIOS = /iPhone|iPad|iPod/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1); // iPadOS
  var isAndroid = /Android/.test(ua);

  function gmailWebUrl(email) {
    return "https://mail.google.com/mail/?view=cm&fs=1" +
      "&to=" + encodeURIComponent(SUPPORT_EMAIL) +
      "&su=" + encodeURIComponent(email.subject) +
      "&body=" + encodeURIComponent(email.body);
  }

  // iOS: try the Gmail app's own link. If the app isn't installed, the page
  // stays visible, so after a moment open Gmail in the browser instead.
  function openGmailAppIOS(email) {
    var timer = setTimeout(function () {
      cleanUp();
      window.location.href = gmailWebUrl(email);
    }, 1500);

    function leftPage() {
      if (document.visibilityState === "hidden") {
        cleanUp();
      }
    }
    function cleanUp() {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", leftPage);
      window.removeEventListener("pagehide", cleanUp);
    }
    document.addEventListener("visibilitychange", leftPage);
    window.addEventListener("pagehide", cleanUp);

    window.location.href = "googlegmail:///co" +
      "?to=" + encodeURIComponent(SUPPORT_EMAIL) +
      "&subject=" + encodeURIComponent(email.subject) +
      "&body=" + encodeURIComponent(email.body);
  }

  // Android: ask Chrome to open the email in the Gmail app, falling back to
  // Gmail in the browser if the app isn't installed.
  function openGmailAppAndroid(email) {
    window.location.href = "intent:" + SUPPORT_EMAIL +
      "?subject=" + encodeURIComponent(email.subject) +
      "&body=" + encodeURIComponent(email.body) +
      "#Intent;scheme=mailto;package=com.google.android.gm;" +
      "S.browser_fallback_url=" + encodeURIComponent(gmailWebUrl(email)) + ";end";
  }

  document.getElementById("send-gmail").addEventListener("click", function () {
    var email = readMessage();
    if (!email) {
      return;
    }
    if (isIOS) {
      openGmailAppIOS(email);
    } else if (isAndroid) {
      openGmailAppAndroid(email);
    } else {
      window.open(gmailWebUrl(email), "_blank", "noopener");
    }
  });
});
