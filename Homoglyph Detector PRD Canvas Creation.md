

# **Expert-Level Product Requirements Document for the Homoglyph Detector**

This Product Requirements Document (PRD) defines the strategic necessity, functional specifications, architectural requirements, and operational metrics for the Homoglyph Detector, a cutting-edge security service designed to neutralize sophisticated character-level spoofing attacks. The architecture emphasizes a hybrid approach combining standardized Unicode algorithms with advanced machine learning for high-speed, high-accuracy detection across all relevant digital artifacts.

---

## **Part I: Strategic Foundation (The Lean Canvas Summary)**

The Homoglyph Detector addresses a critical gap in contemporary cybersecurity defenses. Traditional security layers, optimized for ASCII-based string matching and keyword filtering, are routinely bypassed by attackers who exploit the visual similarity of Unicode characters across different scripts.1 This product is strategically positioned as a mandatory defense layer for high-risk digital environments.

### **1.1 The Homoglyph Detector Lean Canvas**

The following canvas provides the executive overview and defines the business model for the product.2

The Homoglyph Detector Lean Canvas

| Problem | Solution | Unique Value Proposition (UVP) | Unfair Advantage |
| :---- | :---- | :---- | :---- |
| P1: Visually identical Unicode characters (Homoglyphs) enable sophisticated phishing, spoofing, and supply chain attacks, bypassing traditional text-based filters.1 | S1: Low-latency Hybrid Detection API combining standardized Unicode TR-39 analysis with deep learning-based visual recognition (Siamese CNNs).5 | Real-time, script-agnostic detection with quantitative Risk Scoring (AUC \> 0.95), effectively mitigating high-risk deception in URLs and content.7 | Proprietary, continuously curated, machine-learning-augmented Homoglyph Confusables Dataset, capable of detecting novel and complex CJK homoglyphs.9 |
| **Customer Segments** | **Key Metrics** | **Channels** | **Cost Structure** |
| Large Enterprises (Email/Brand Protection), MSSPs/Cybersecurity Vendors (API Integration), SOC/IR Analysts, Software Developers (Content Filtering/Anti-Abuse). | Detection Accuracy (AUC \> 0.95), False Positive Rate (FPR \< 1.0%), API Latency (P95 \< 30ms for core check), Daily API Throughput (RPS \> 5,000).8 | Direct API Sales (Tiered Subscription), Partner Integrations (Email Gateways, Browser Security), Enterprise On-Premise Licensing. | High R\&D for ML Model Training/Refinement (GPU resources), Cloud Compute Infrastructure (API serving), Data Curation and Unicode Standard Maintenance.13 |
| **Revenue Streams** |  |  |  |
| Tiered API Usage Subscription (Per 1,000 Queries), Annual Enterprise Platform License, Premium Data Feeds (Confusables List). |  |  |  |

### **1.2 The Homoglyph Threat Landscape: Justification for Product Necessity**

Homoglyph attacks, sometimes referred to incorrectly as homograph attacks 15, rely on exploiting the vastness of the Unicode character set to substitute characters in a manner that is visually imperceptible to humans but fundamentally different to machines. This exploitation creates deception that even the most vigilant users struggle to identify.1

The threat is highly pervasive, spanning multiple critical attack surfaces.7 A primary vector is the Internationalized Domain Name (IDN) homograph attack, where domains visually resemble legitimate counterparts—for instance, аррӏе.com using Cyrillic letters to spoof apple.com.1 Attackers leverage this technique for malware distribution and phishing.16 While major web browsers implement algorithms to counter IDN attacks by presenting the underlying Punycode form (e.g., xn-- prefix) 16, this protection is inconsistent or non-existent in critical areas like email clients, web comments, and internal corporate systems.15

Beyond domains, homoglyph attacks are commonly detected in:

* **Email Spoofing:** Altering the sender address or display name (e.g., using Cyrillic 'o' in admin@goоgle.com) to bypass quick visual inspections and automated email filtering tools that rely on keyword or string pattern matching.4  
* **Software Supply Chain Intrusions:** Manipulating package or file names (e.g., substituting characters in numpy to create numpi) to trick developers into installing malicious software.1  
* **Content Filtering Evasion:** Homoglyph substitution is a documented method used to circumvent content filters, including those powered by advanced Large Language Models (LLMs), by altering character code points while preserving visual meaning for the human reader.7

The underlying vulnerability stems from the Unicode standard’s inclusion of characters from diverse scripts (Cyrillic, Greek, Armenian, CJK) that have identical or nearly identical visual representations (glyphs) to Latin characters.1 The detector is necessary because traditional defenses are optimized for ASCII, making them inherently blind to the Unicode explosion utilized by attackers 1

---

## **Part II: Product Definition and Functional Requirements (FR)**

The Homoglyph Detector will be implemented as a robust, high-availability API service designed for seamless integration into existing security architectures, and supported by client-side mechanisms for user-facing defense.

### **2.1 Target User Profiles and Contexts**

The product must meet the specialized needs of three primary user groups:

| Profile | Context/Need | Primary Requirement |
| :---- | :---- | :---- |
| **API Integrators** (Security Vendors, Platform Engineers) | Integrating detection into high-throughput systems (Email gateways, DNS resolvers, application firewalls). | Low Latency (P95 \< 30ms), High Availability (99.99%), Comprehensive API Documentation. |
| **Security Analysts/SOC Teams** | Investigating alerts, prioritizing incident response based on quantitative risk. | Quantifiable Risk Scoring, Detailed Script/Character Analysis Visualization, Integration with Security Orchestration, Automation, and Response (SOAR) platforms.7 |
| **End Users (Client-Side)** | Real-time defense against malicious links and spoofed emails encountered during daily operations. | Non-intrusive, real-time visual highlighting and explicit warning pop-ups or banners within the operating environment.14 |

### **2.2 Functional Capabilities (FRs)**

#### **FR-1: Comprehensive Input Handling and Parsing**

The system must be versatile enough to analyze strings originating from various artifacts within the digital environment. This capability requires the API to accept and parse diverse inputs, including raw text strings, full URLs, domain names (both Unicode and Punycode), specific elements from email headers (such as the sender field), content from the email body, and system identifiers like file or process names.1 Upon ingestion, the input must undergo an immediate standardization step involving **Unicode Normalization (NFD/NFKC)** to resolve any character decomposition obfuscation that attackers might use to bypass initial filters.5

#### **FR-2: Punycode/IDN Management**

Given the prevalence of IDN attacks, the detector must handle the encoding and decoding of domains. The system must be capable of accurately translating Internationalized Domain Names (IDNs) to their ASCII-compatible Punycode form (prefixed with xn--) and translating Punycode back to Unicode.16 This bidirectional translation is necessary for two reasons: first, to perform analysis against existing blacklists of malicious Punycode entries 17; and second, to identify and flag domains where the Unicode representation—the version displayed to the end user—is highly confusable with known, high-value, legitimate targets (e.g., major financial institutions or critical enterprise assets).

#### **FR-3: Core Homoglyph Detection and Mapping**

The foundational function of the detector is to systematically analyze every character in the input string. The system must identify characters that belong to non-Latin scripts (e.g., Cyrillic, Greek) or specialized Unicode symbol sets but visually resemble standard Latin characters or common alphanumerics (0-9, A-Z).23 Following identification, these homoglyphs must be mapped back to their closest primary Latin/ASCII equivalent. This mapping process relies heavily on the **Unicode TR-39 skeleton algorithm** and the internal proprietary visual datasets.5

#### **FR-4: Script Mixing Analysis**

The detector must go beyond simple character substitution detection by quantifying the complexity of script usage within a string. The system must actively detect and quantify the level of "script mixing" (i.e., the interleaving of characters from multiple different scripts such as Latin, Cyrillic, Greek, or various symbols).23 While standard text often contains some level of mixing (such as punctuation or numerals), a high concentration of visually confusable non-Latin characters specifically within the *alphabetic components* or the *root domain* of an identifier should serve as an immediate trigger for a high-risk flag.

The rationale for this metric is rooted in threat actor methodology: attackers replace critical Latin characters with non-Latin counterparts that maintain visual similarity (e.g., Cyrillic 'а' replacing Latin 'a').7 Quantifying the ratio of Non-Latin Confusable Characters to the Total Alphanumeric Characters in the string provides a critical metric superior to a binary pass/fail result. This script-mixing quantification is essential for differentiating benign international content from malicious, deceptive spoofing attempts, thus significantly enriching the data provided for automated security analysis.

#### **FR-5: Risk Scoring and Confidence Intervals**

The product output must provide a clear, actionable metric for prioritization. The API response must include a quantitative risk score (ranging from 0-100) that indicates the statistical likelihood that the input string is part of a homoglyph attack.7 Furthermore, to manage the expectations of SOC analysts and downstream automated systems, the response must include confidence intervals derived from the underlying machine learning detection models. These confidence intervals (e.g., those related to the Area Under the Receiver Operating Characteristic Curve, AUC) provide necessary context regarding the certainty of the score, aiding in effective alert prioritization.27

#### **FR-6: Whitelisting and False Positive Mitigation**

The successful deployment of a homoglyph detector in a large corporate environment is contingent upon minimizing the False Positive Rate (FPR), as excessive false alarms lead to analyst alert fatigue and product distrust.6 The system must maintain an administrative whitelist of legitimate domains, strings, or specific non-ASCII character sequences that are approved for use within the organization. This capability is critical because many legitimate companies and products use non-dictionary words or acceptable Internationalized Domain Names (IDNs) in their branding.6 The operational necessity of minimizing FPR mandates that this whitelist feature be integrated directly with the user feedback mechanism.14 Allowing administrators and users to refine the allowed character sets provides the necessary labeled data to tune the model for specific customer environments, effectively transforming the product into a self-tuning, enterprise-specific defense mechanism.

---

## **Part III: Core Processing Engine and Algorithmic Requirements**

The Homoglyph Detector relies on a specialized hybrid architecture designed to achieve optimal balance between detection speed (low latency) and forensic accuracy (low FPR/high AUC).

### **3.1 Hybrid Detection Methodology**

The core processing involves two primary, complementary layers: a fast, standards-based Unicode check and a highly accurate, compute-intensive visual analysis.

Detection Algorithm Comparison

| Algorithm/Technique | Pros | Cons | Primary Use Case |
| :---- | :---- | :---- | :---- |
| **Unicode TR-39 Skeleton Mapping** | Extremely Fast (low latency), Standards-based, low compute overhead.5 | Relies on predefined confusables list, may miss novel or context-dependent visual similarity (e.g., CJK).9 | Real-time API proxy checks, high-volume initial filtering, standard Latin/Cyrillic confusion sets. |
| **Visual Similarity (Siamese CNN)** | High accuracy (AUC improvement 13–45%), robust against various fonts/scripts, learns nuanced visual features.8 | Computationally heavy (requiring specialized infrastructure), higher latency, complex to train.12 | Audit checks, high-risk flag verification, detection of complex scripts (CJK), and analysis of unknown/novel glyphs.9 |
| **Hashing & ML Classification** | Excellent integrity check, highly accurate final binary classification (e.g., Random Forest achieves 99.8% accuracy).14 | Sensitive to normalization failures, requires a large, paired dataset of legitimate and illegitimate hashes/features.14 | Final decision layer for URL legitimacy checks, providing tamper detection and non-visual feature integration. |

### **3.2 Layer 1: Unicode Normalization and Standardization**

This initial layer leverages the speed and standardization provided by the Unicode Consortium’s technical reports to perform rapid string simplification and comparison.

#### **Process Flow (Skeletonization)**

The process must follow a mandated simplification chain to ensure standardization before character mapping 5:

1. **Normalization (NFKC/NFD):** The input string is first normalized. Using Normalization Form D (NFD) is crucial as it separates base characters from combining marks (diacritics), facilitating subsequent cleanup.5  
2. **Diacritic Stripping:** Combining diacritical marks (such as those in the \\p{InCombiningDiacriticalMarks} category) are systematically removed. This removes common obfuscation techniques where characters are constructed using standard ASCII followed by combining marks to alter visual appearance.5  
3. **Case Folding:** The resulting string is converted to a standardized case (typically lowercase) to ensure that the detection mechanism is case-insensitive, preventing simple case differences from masking confusable characters.  
4. **Confusable Mapping (Skeleton Algorithm):** The standardized string is then processed using the Unicode TR-39 skeleton algorithm. This algorithm relies on a maintained list of confusables to map visually similar characters (e.g., Latin 'a', Cyrillic 'a', Greek 'α') to a single, common "skeleton" representation.5 If the skeleton of the input string matches the skeleton of a known legitimate or blacklisted string, a confusable alert is triggered.

#### **Data Requirements and Maintenance**

The system’s integrity is dependent on its data sources. It must utilize and constantly update the Unicode Consortium’s Confusables Data files, strictly aligning with the current Unicode Technical Standard (UTS) and Technical Report 39 (TR-39).13 Because Unicode security standards are dynamic and technical reports may be published as "draft" or "stable" documents 13, rigorous version control and migration planning are mandatory. Any delay in incorporating new versions of TR-39 upon their stable release creates a security gap, as attackers will exploit newly categorized character substitutions. The system must mandate procedures to incorporate new TR-39 versions immediately upon stable release, treating this dataset as a fundamental, dynamic security dependency.

### **3.3 Layer 2: Visual Similarity Analysis (Deep Learning)**

To address the limitations of the fixed TR-39 list—particularly against novel attacks, complex fonts, and highly visually dense scripts—a second detection layer is required that operates on the visual features of the text.

#### **Siamese CNN Architecture**

The Homoglyph Detector must incorporate a dedicated Siamese Convolutional Neural Network (CNN) architecture.6 This architecture is fundamentally different from string comparison because it operates on *rendered images* of the text, not the character codes themselves.8 The CNN learns a highly optimized metric space by comparing string images, enabling it to detect visual similarity accurately regardless of the underlying character set or font choice.6 This approach has been shown to offer a considerable improvement in efficacy, ranging from a **13% to 45% increase in AUC** over baseline techniques like Levenshtein distance.8

#### **Addressing Complex Scripts**

The visual approach is particularly critical for character sets such as Chinese, Japanese, and Korean (CJK), where the subtlety of glyph similarity is beyond the scope of simple character mapping.9 The use of deep neural networks, such as Vision Transformers (as utilized in HomoglyphsCJK) 9, allows the system to quantify character visual similarity by training the model on the same character rendered in different fonts. This self-supervised learning ensures that the detector is highly extensible and robust, capable of analyzing complex scripts and even ancient character forms.9

#### **Performance Management**

Visual analysis via CNN is computationally demanding.8 To ensure the overall low-latency Non-Functional Requirements are met, Layer 2 processing must be managed judiciously. It should be used asynchronously for verifying high-risk inputs flagged by Layer 1, or for scheduled, high-accuracy audit checks against registered domains or internal blacklists, thereby preventing resource contention with the core, real-time TR-39 functionality.

---

## **Part IV: User Interface (UI), Output Format, and Remediation**

Effective homoglyph detection requires not only highly accurate processing but also clear, actionable outputs and visualization tools to assist security analysts and end users.

### **4.1 Output Format and API Structure (FR-7)**

The primary interface is a structured, high-speed RESTful API, providing clear JSON output. The structured response must contain sufficient data for automated prioritization and human forensic analysis:

1. **Detection Status:** Categorization of the result (e.g., CLEAN, CONFUSABLE, SPOOF).  
2. **Risk Score:** The quantitative score (0-100) based on Layer 1 and Layer 2 analysis.  
3. **Confidence Interval:** Statistical assurance (e.g., 90% confidence that the actual risk is within a defined range).27  
4. **Analysis Details:**  
   * **Homoglyph Map:** A character-by-character array detailing: the original character, its specific Unicode point (U+XXXX) 19, its script source (e.g., Cyrillic, Greek, Latin), and its standard ASCII/Latin equivalent (Skeleton character).26  
   * **Punycode:** The Punycode representation, if the input was an Internationalized Domain Name.16  
   * **Whitelisted Status:** A boolean flag indicating if the input string or its derived domain is on a trusted exclusion list.

### **4.2 Visualization Requirements (V.R.) for Client-Side Tools**

For client-side applications (browser extensions, email plugins), the core challenge is breaking the visual deception that fools the human eye.7

#### **VR-1: Character Highlighting and Script Mixing Indicators**

The tool must visually assist the user by highlighting the deceptive elements in real-time.19 A color-coding or visual cue mechanism (e.g., a subtle red box or underlining) must be used to identify characters that are non-Latin yet visually confusable with expected Latin characters. This direct visual alteration is necessary because standard defense mechanisms often fail to recognize or automatically inspect manipulated text.7 Furthermore, a clear indicator, such as a script name or color-code key, must be displayed next to characters that deviate from the majority script within the string (e.g., showing "Cyrillic" next to a Cyrillic 'a' within an otherwise Latin string).7

#### **VR-2: Punycode Toggle/Display**

For all detected URLs, the client interface must offer a prominent, accessible toggle that allows the user to switch between the visually deceptive Unicode display and the underlying Punycode representation (the xn-- encoded form).18 This forces explicit user scrutiny of the true domain identity.

#### **VR-3: Alert Modality and Context**

Alerts must be designed to be non-intrusive yet impossible to ignore. A banner or modal must clearly explain the reason for the flag, display the associated risk score, and provide explicit, immediate remediation suggestions such as "Do not click" or "Contact security team".14

### **4.3 Remediation and Feedback Loop**

#### **Remediation (R-1)**

The high-fidelity risk scores and detailed analysis provided by the API must integrate seamlessly into automated security platforms (e.g., SOAR or XSOAR). This integration allows for rapid, automated response actions proportional to the risk detected, including immediate email quarantine or removal, blocking malicious senders, disabling affected user accounts, or redirecting browser traffic to a safe warning page.7

#### **User Feedback Mechanism (R-2)**

Users and administrators must have a dedicated channel to submit feedback on detection results (e.g., reporting a legitimate email as a False Positive or flagging a missed threat). This feedback is critical for continuous model improvement.14 This capability closes the operational loop: the labeled data provided by user feedback directly informs model retraining and refines the enterprise-specific whitelist.14 This mechanism is essential for mitigating the challenge that non-dictionary words and non-standard corporate names pose to high-accuracy detection systems, transforming the detector into a continuously improving defense system tailored to the customer’s unique environment.6

---

## **Part V: Non-Functional Requirements (NFRs) and Operational Metrics**

The operational viability of a real-time security detection service is defined by its ability to perform under extreme constraints of speed, reliability, and accuracy.

### **5.1 Performance and Scalability Requirements**

The detector must support high-volume deployment environments, often acting as a proxy or middleware that analyzes all incoming and outgoing web/email traffic.14

* **Deployment Architecture:** The system must be designed for both standalone API deployment (for integration) and high-availability proxy/middleware deployment (situated between the firewall and internet proxy).14 The proxy model must be capable of leveraging multiple servers simultaneously to manage high request loads.  
* **Throughput (NFR-THR-01):** The core TR-39 detection API (Layer 1\) must be architected to handle a minimum sustained load of **5,000 Requests Per Second (RPS)** during peak operational hours. This high throughput is non-negotiable for seamless integration into large enterprise network choke points.12  
* **Resource Management:** Dedicated resources must be allocated for CNN/Visual analysis (Layer 2\) to ensure that its computationally expensive operations do not create resource contention or introduce latency spikes that impact the real-time performance of the low-latency TR-39 analysis (Layer 1).

### **5.2 Latency and Reliability Requirements**

Low latency is the most critical non-functional requirement for an anti-phishing solution that operates inline.

* **Real-Time Latency (NFR-LAT-01):** For the core TR-39 detection API, the **P95 API Response Time must be less than 30 milliseconds (ms)**.11 This stringent requirement ensures that the detection process adds negligible delay to standard network traffic processing, allowing the detector to be deployed as a mandated security proxy without degrading user experience.14  
* **Availability (NFR-AVA-01):** The service must target an uptime of **99.99%** (Four Nines). Given its critical position in traffic flow, the deployment architecture must mandate graceful failure handling. In mission-critical environments, the system should be configured to fail closed, blocking suspicious traffic, but only after confirming detection is truly unavailable; otherwise, it must fail open to prevent total communication disruption.

### **5.3 Accuracy and Error Rate Metrics**

The success of the machine learning component is measured against established security benchmarks.

| NFR Category | Requirement ID | Target Benchmark | Justification |
| :---- | :---- | :---- | :---- |
| **Accuracy** | NFR-ACC-01 | **Area Under Curve (AUC) \> 0.95** | Achieving an AUC greater than 0.95 demonstrates state-of-the-art efficacy and statistical separation between legitimate and malicious strings, reflecting the significant advantage of ML over legacy string comparisons.8 |
| **False Positives** | NFR-FPR-01 | **False Positive Rate (FPR) \< 1.0%** | A stringent low FPR is mandated to prevent alert fatigue among security analysts and to ensure legitimate business communications are not disrupted, particularly considering the difficulty of filtering non-dictionary corporate names.6 |
| **Recall (True Positives)** | NFR-REC-01 | **Target Recall \> 99.0%** (for high-value targets) | Maximizing the capture rate for all spoofing attempts against predefined high-value targets (e.g., Fortune 500 brands, major financial sites) is paramount, necessitating the use of ensemble models or transfer learning to achieve maximum capture.10 |

### **5.4 Security and Maintainability**

* **Security (NFR-SEC-01):** The system must adhere to stringent security protocols to protect data Confidentiality, Integrity, and Availability.31 Implementation requires: data encryption at rest (AES-256), encryption in transit (TLS 1.3) 32, and the application of Zero-Trust Architecture principles for verifying identity and enforcing least privilege across all internal microservices and access points.32  
* **Maintainability (NFR-MNT-01):** The threat landscape evolves rapidly; therefore, the system must support rapid operational deployment of updated detection models (e.g., weekly retraining based on new threat intelligence or feedback data). Furthermore, the mandated integration of new Unicode TR-39 versions must be completed within 30 days of their stable release to prevent vulnerability to newly documented character substitution techniques.13

### **5.5 Critical Homoglyph Character Sets**

The detection algorithms must be specifically weighted to prioritize known, high-risk character sets due to their proven exploitation history in cyberattacks.

Critical Homoglyph Character Sets

| Script | Risk Level | Key Confusable Characters (Examples) | Citation |
| :---- | :---- | :---- | :---- |
| **Cyrillic** | High (Most Common) | а, е, о, р, с, х, ј, і, Ӏ, Ѕ (11 common lowercase glyphs) | 21 |
| **Greek** | Medium | ο (omicron), ν (nu), Α (Alpha), Τ (Tau) | 23 |
| **Latin Extensions/Symbols** | Medium | ӏ (Cyrillic Palochka, looks like l/I), @ (replaces a),\! (replaces I) | 1 |
| **Numerals/Alphanumeric** | Persistent | 0 (Zero) vs. O (Capital O), 1 (One) vs. l (Lowercase L) | 23 |
| **CJK (Chinese, Japanese, Korean)** | High (Visual complexity) | Specialized characters requiring visual (CNN) detection for nuanced similarity | 9 |

---

## **Conclusion and Strategic Recommendation**

The Homoglyph Detector, as defined by this PRD, transitions homoglyph defense from a failure-prone, standards-based exercise to a robust, high-performance security service. The hybrid architecture, mandating both the high-speed Unicode TR-39 skeleton analysis and the high-accuracy visual metric learned via Siamese CNNs, ensures comprehensive coverage against both common and novel spoofing techniques, including those involving complex CJK scripts.8

The emphasis on stringent Non-Functional Requirements, specifically the **P95 latency target of less than 30ms** and **FPR below 1.0%**, is a direct response to the requirements of real-world enterprise deployment.6 By focusing on quantifiable risk scoring and implementing mandatory feedback loops for continuous improvement, the product minimizes the risk of alert fatigue while maximizing its strategic utility for SOAR integration and automated remediation.7 The mandatory maintenance protocol for incorporating new Unicode standards ensures the product remains current against an evolving threat landscape.13 The resulting detector provides a state-of-the-art, necessary defense against the visually deceptive and increasingly widespread homoglyph attack vector.

#### **Works cited**

1. What is a Homoglyph Attack? \- Feroot Security, accessed on October 8, 2025, [https://www.feroot.com/education-center/what-is-a-homoglyph-attack/](https://www.feroot.com/education-center/what-is-a-homoglyph-attack/)  
2. What is a Lean Canvas? (Examples and Tips), accessed on October 8, 2025, [https://www.canva.com/online-whiteboard/lean-canvas/](https://www.canva.com/online-whiteboard/lean-canvas/)  
3. Understanding Lean Canvas in Software Development: A Comprehensive Guide \- Teamhub, accessed on October 8, 2025, [https://teamhub.com/blog/understanding-lean-canvas-in-software-development-a-comprehensive-guide/](https://teamhub.com/blog/understanding-lean-canvas-in-software-development-a-comprehensive-guide/)  
4. Homoglyph Email Attacks: Understanding and Mitigating the Threat, accessed on October 8, 2025, [https://www.meshsecurity.io/blog/homoglyph-attacks-understanding-and-mitigating-the-threat](https://www.meshsecurity.io/blog/homoglyph-attacks-understanding-and-mitigating-the-threat)  
5. Homoglyph attack detection in email phishing \- java \- Stack Overflow, accessed on October 8, 2025, [https://stackoverflow.com/questions/22448369/homoglyph-attack-detection-in-email-phishing](https://stackoverflow.com/questions/22448369/homoglyph-attack-detection-in-email-phishing)  
6. Homoglyph Detection \- Technique D3-HD \- MITRE D3FEND, accessed on October 8, 2025, [https://d3fend.mitre.org/technique/d3f:HomoglyphDetection/](https://d3fend.mitre.org/technique/d3f:HomoglyphDetection/)  
7. The Ηоmоgraph Illusion: Not Everything Is As It Seems, accessed on October 8, 2025, [https://unit42.paloaltonetworks.com/homograph-attacks/](https://unit42.paloaltonetworks.com/homograph-attacks/)  
8. Detecting Homoglyph Attacks with a Siamese Neural Network \- arXiv, accessed on October 8, 2025, [https://arxiv.org/pdf/1805.09738](https://arxiv.org/pdf/1805.09738)  
9. HomoglyphsCJK \- Melissa Dell, accessed on October 8, 2025, [https://dell-research-harvard.github.io/resources/homoglyphscjk](https://dell-research-harvard.github.io/resources/homoglyphscjk)  
10. Convolutional Neural Network Based Ensemble Approach for Homoglyph Recognition, accessed on October 8, 2025, [https://www.mdpi.com/2297-8747/25/4/71](https://www.mdpi.com/2297-8747/25/4/71)  
11. Is Your API Real Time? Test Its Latency with the rtapi Tool from NGINX \- F5, accessed on October 8, 2025, [https://www.f5.com/company/blog/nginx/api-real-time-test-latency-responsiveness-nginx-rtapi-tool](https://www.f5.com/company/blog/nginx/api-real-time-test-latency-responsiveness-nginx-rtapi-tool)  
12. GlyphNet: Homoglyph domains dataset and detection using attention-based Convolutional Neural Networks \- arXiv, accessed on October 8, 2025, [https://arxiv.org/html/2306.10392](https://arxiv.org/html/2306.10392)  
13. UTS \#39: Unicode Security Mechanisms, accessed on October 8, 2025, [http://www.unicode.org/reports/tr39/tr39-14.html](http://www.unicode.org/reports/tr39/tr39-14.html)  
14. Homoglyph Attack Detection Model Using Machine Learning and Hash Function \- MDPI, accessed on October 8, 2025, [https://www.mdpi.com/2224-2708/11/3/54](https://www.mdpi.com/2224-2708/11/3/54)  
15. HTTP Spoofing (IDN Homograph Attacks) \- Invicti, accessed on October 8, 2025, [https://www.invicti.com/learn/mitm-https-spoofing-idn-homograph-attack/](https://www.invicti.com/learn/mitm-https-spoofing-idn-homograph-attack/)  
16. Watch Your Step: The Prevalence of IDN Homograph Attacks \- Akamai, accessed on October 8, 2025, [https://www.akamai.com/blog/security/watch-your-step-the-prevalence-of-idn-homograph-attacks](https://www.akamai.com/blog/security/watch-your-step-the-prevalence-of-idn-homograph-attacks)  
17. What is an IDN Homograph Attack and How Do You Protect Yourself? \- By zvelo, accessed on October 8, 2025, [https://zvelo.com/what-is-idn-homograph-attack-protect-yourself/](https://zvelo.com/what-is-idn-homograph-attack-protect-yourself/)  
18. Homoglyph Domain Attacks: When “ん” Isn't What It Seems \- Keep Aware, accessed on October 8, 2025, [https://keepaware.com/blog/homoglyph-domain-attacks](https://keepaware.com/blog/homoglyph-domain-attacks)  
19. Beware Of Homoglyph Attacks: Latin Vs Cyrillic Characters \- Inspiroz, accessed on October 8, 2025, [https://inspiroz.com/what-is-a-homoglyph-attack/](https://inspiroz.com/what-is-a-homoglyph-attack/)  
20. A big list of homoglyphs and some code to detect them \- GitHub, accessed on October 8, 2025, [https://github.com/codebox/homoglyph](https://github.com/codebox/homoglyph)  
21. Homoglyph Encoding Strategy \- Promptfoo, accessed on October 8, 2025, [https://www.promptfoo.dev/docs/red-team/strategies/homoglyph/](https://www.promptfoo.dev/docs/red-team/strategies/homoglyph/)  
22. SilverSpeak: Evading AI-Generated Text Detectors using Homoglyphs \- ACL Anthology, accessed on October 8, 2025, [https://aclanthology.org/2025.genaidetect-1.1.pdf](https://aclanthology.org/2025.genaidetect-1.1.pdf)  
23. IDN homograph attack \- Wikipedia, accessed on October 8, 2025, [https://en.wikipedia.org/wiki/IDN\_homograph\_attack](https://en.wikipedia.org/wiki/IDN_homograph_attack)  
24. How can large models defend against Unicode encoding obfuscation attacks on text?, accessed on October 8, 2025, [https://www.tencentcloud.com/techpedia/121550](https://www.tencentcloud.com/techpedia/121550)  
25. Homograph Attack (Punycode) \- Unprotect Project, accessed on October 8, 2025, [https://unprotect.it/technique/homograph-attack-punycode/](https://unprotect.it/technique/homograph-attack-punycode/)  
26. Fake Text (Homoglyph) Detector and Generator \- Originality.ai, accessed on October 8, 2025, [https://originality.ai/blog/fake-text-homoglyph-detector-and-generator](https://originality.ai/blog/fake-text-homoglyph-detector-and-generator)  
27. Special-Character Adversarial Attacks on Open-Source Language Models \- arXiv, accessed on October 8, 2025, [https://arxiv.org/html/2508.14070v1](https://arxiv.org/html/2508.14070v1)  
28. UTS \#39: Unicode Security Mechanisms, accessed on October 8, 2025, [http://www.unicode.org/reports/tr39/tr39-9.html](http://www.unicode.org/reports/tr39/tr39-9.html)  
29. Highlight Patterns in Text \- Online Text Tools, accessed on October 8, 2025, [https://onlinetexttools.com/highlight-patterns-in-text](https://onlinetexttools.com/highlight-patterns-in-text)  
30. What is latency? | How to fix latency \- Cloudflare, accessed on October 8, 2025, [https://www.cloudflare.com/learning/performance/glossary/what-is-latency/](https://www.cloudflare.com/learning/performance/glossary/what-is-latency/)  
31. Non-functional requirements. Previous… | by Kostiantyn Ivanov | Medium, accessed on October 8, 2025, [https://medium.com/@svosh2/non-functional-requirements-ce6e55305900](https://medium.com/@svosh2/non-functional-requirements-ce6e55305900)  
32. Non-functional Application Requirements: Security \- DEV Community, accessed on October 8, 2025, [https://dev.to/aws-builders/non-functional-application-requirements-security-4613](https://dev.to/aws-builders/non-functional-application-requirements-security-4613)