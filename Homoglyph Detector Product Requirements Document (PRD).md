# **Homoglyph Detector Product Requirements Document (PRD)**

## **Overview**

The goal of the Homoglyph Detector product is to protect users, brands, and systems from malicious misuse of visually similar characters. Attackers exploit Unicode characters from multiple scripts to craft strings that resemble trusted names and domains. These homoglyphs are used in phishing emails, fake domain registrations, trademark impersonation, and in obfuscation to bypass filters. For example, the Latin letter **a** and the Cyrillic **а** look identical but have different code points. The Unicode consortium’s confusables list catalogues such pairs[unicode.org](https://www.unicode.org/reports/tr36/confusables.txt#:~:text=%40identical%20in%20most%20fonts%20,both%20are%20representable). Sophisticated attacks mix characters from different scripts (for example combining Latin and Cyrillic) to register look‑alike domain names. Malicious actors also exploit zero‑width characters and extended scripts to defeat detection[originality.ai](https://originality.ai/blog/fake-text-homoglyph-detector-and-generator#:~:text=%2A%20Real,categorizes%20homoglyphs%20by%20visual%20similarity). This product will empower security teams, domain registrars and developers to identify and remediate homoglyph risks before they are abused.

## **Scope**

The Homoglyph Detector will provide automated analysis of strings to detect and score the use of visually similar characters. In scope are input types such as domain names, email addresses, user names and arbitrary text. The product does not perform network scanning, but it integrates with external services (for example domain registration feeds) to ingest lists for analysis. It will not block or take down domains by itself; instead it generates detections and remediation suggestions for downstream systems.

## **Target users and key use cases**

| User type | Use case |  
 | Security operations and brand‑protection teams | Monitor new domain registrations and email addresses to identify look‑alike names that impersonate a company or brand. The tool flags domains like `аррӏе.com` where Cyrillic characters replace Latin letters and assigns a risk score[dn.org](https://dn.org/machine-learning-models-for-homoglyph-risk-scoring/#:~:text=At%20the%20foundation%20of%20any,would%20be%20marked%20as). Analysts can take action (for example takedown requests) based on the score. |  
 | Domain registrars | When a customer requests to register an internationalized domain name (IDN), evaluate the name’s skeleton (the simplified representation after mapping homoglyphs) against existing domains. If the name shares a skeleton with a registered name, warn the applicant. Many registrars implement similar checks due to ICANN policies on script mixing[alephsecurity.com](https://alephsecurity.com/2020/07/23/revised-homograph-attacks2/#:~:text=5,show%20the%20component%20in%20punycode). |  
 | Email and messaging providers | Scan sender addresses and display names in real time to highlight suspicious characters to recipients. For example, show an alert when an email comes from "suрр߀rt" (with Cyrillic `р` and Armenian `օ`) instead of the expected "support". Integration with spam filters can assign extra weight to messages with high scores. |  
 | Content moderation and filter authors | Identify offensive or banned words that are hidden using homoglyphs. Libraries such as the Codebox homoglyph search function allow developers to detect banned words like "credit" even when characters are substituted with Cyrillic letters[codebox.net](https://codebox.net/pages/homoglyph-detection#:~:text=I%20have%20tried%20to%20compile,that%20may%20be%20useful%20to). The product will provide similar functionality with updated confusion sets. |  
 | Developers | Integrate homoglyph detection into applications via an API. For example, online forms can call the API to prevent users from registering deceptive user names. |

## **Core functional requirements**

### **Confusion set mapping**

* Use the Unicode consortium’s `confusables.txt` as the foundation for mapping characters to their Latin look‑alike. The file lists visually confusable characters (for example Latin "a" and Cyrillic "а") and suggests performing normalization before mapping[unicode.org](https://www.unicode.org/reports/tr36/confusables.txt#:~:text=%40identical%20in%20most%20fonts%20,both%20are%20representable). The product will parse this list and include categories of similarity (high, medium, low) based on the research from the Originality.ai tool[originality.ai](https://originality.ai/blog/fake-text-homoglyph-detector-and-generator#:~:text=%2A%20Real,categorizes%20homoglyphs%20by%20visual%20similarity).

* Extend the mapping using datasets such as SimChar. SimChar generates bitmaps of characters and defines homoglyphs when the pixel difference is below a threshold (Δ ≤ 4\)[arxiv.org](https://arxiv.org/pdf/1909.07539.pdf). This expansion adds over thirteen thousand homoglyph pairs, increasing coverage beyond the Unicode list[arxiv.org](https://arxiv.org/pdf/1909.07539.pdf).

* Support more than twelve writing systems and character sets, including Cyrillic, Greek, fullwidth characters, mathematical symbols, Armenian, Cherokee, International Phonetic Alphabet, Latin extended, CJK ideographs, Myanmar and Malayalam[originality.ai](https://originality.ai/blog/fake-text-homoglyph-detector-and-generator#:~:text=Characters%20Covered%3A).

* Maintain zero‑width and combining characters; detect when they are used to obfuscate strings[originality.ai](https://originality.ai/blog/fake-text-homoglyph-detector-and-generator#:~:text=,Width%20Space%20%28U%2B200B).

### **Script detection and mixing rules**

* Determine the script of each character using the Unicode Script property. Apply rules from the Highly Restrictive profile of Unicode Technical Standard 39 (UTS 39\) to evaluate mixed‑script strings[alephsecurity.com](https://alephsecurity.com/2020/07/23/revised-homograph-attacks2/#:~:text=5,show%20the%20component%20in%20punycode). In particular:

  * Latin, Cyrillic and Greek characters cannot be mixed within the same component[alephsecurity.com](https://alephsecurity.com/2020/07/23/revised-homograph-attacks2/#:~:text=5,show%20the%20component%20in%20punycode).

  * ASCII‑range Latin characters may mix only with Chinese (Han and Bopomofo), Japanese (Kanji, Katakana, Hiragana) and Korean (Hangul, Hanja)[alephsecurity.com](https://alephsecurity.com/2020/07/23/revised-homograph-attacks2/#:~:text=,Hangul%2C%20Hanja).

  * Han characters may mix with Bopomofo, Hiragana, Katakana and Hangul[alephsecurity.com](https://alephsecurity.com/2020/07/23/revised-homograph-attacks2/#:~:text=,be%20mixed%20with%20Bopomofo).

* If the component fails the script mixing check, treat the string as suspicious and flag it for further analysis or display it in Punycode to the user (for domain names).

### **Normalization and skeletonization**

* Perform Unicode normalization (NFKD) and case folding to standardize input strings before detection. Strip diacritics and map characters to their canonical forms.

* Generate a skeleton by replacing each character with its Latin look‑alike from the confusion set. Skeletons are compared to known brand domains or dictionary words to detect impersonation[dn.org](https://dn.org/machine-learning-models-for-homoglyph-risk-scoring/#:~:text=One%20of%20the%20most%20important,high%20probability%20of%20deceptive%20intent). If two domain names have identical skeletons but different code points, raise an alert.

### **Visual similarity metrics**

* Provide multiple detection strategies:

  * **Symbol‑based similarity**: Compare strings based on substitution of confusable characters and compute the edit distance. Use weights so that replacing a character with a visually similar character has lower cost than other substitutions[arxiv.org](https://arxiv.org/pdf/1805.09738#:~:text=homoglyphs%20are%20not%20always%20used,data%20to%20further%20future%20research).

  * **Bitmap distance**: For each character, compute the difference between its 32×32 bitmap and that of the corresponding Latin character. Characters whose difference (Δ) is below a threshold are marked as homoglyphs[arxiv.org](https://arxiv.org/pdf/1909.07539.pdf).

  * **Siamese convolutional neural network**: Convert entire strings to images and compute feature vectors using a Siamese CNN. The model learns a metric that places spoofed names close to legitimate names and indexes them using KD‑Trees to perform fast similarity search[arxiv.org](https://arxiv.org/pdf/1805.09738#:~:text=homoglyphs%20are%20not%20always%20used,data%20to%20further%20future%20research).

### **Machine‑learning risk scoring**

* Incorporate machine‑learning models to assign a risk score to detected strings. The DN.org report describes features such as script mix ratio, character rarity, string entropy, brand affinity and contextual signals like domain age, DNS lookup frequency and WHOIS anomalies[dn.org](https://dn.org/machine-learning-models-for-homoglyph-risk-scoring/#:~:text=Beyond%20visual%20similarity%2C%20machine%20learning,commerce%2C%20authentication%2C%20or%20public%20services). Use ensemble classifiers (decision trees, gradient boosting, neural networks) to combine these features into a probabilistic risk score[dn.org](https://dn.org/machine-learning-models-for-homoglyph-risk-scoring/#:~:text=Ensemble%20learning%20approaches%20are%20commonly,This%20score).

* Provide interpretability tools (for example SHAP or LIME) to explain which characters or features contributed most to the risk score[dn.org](https://dn.org/machine-learning-models-for-homoglyph-risk-scoring/#:~:text=To%20increase%20interpretability%2C%20especially%20in,a%20top%20500%20global%20brand).

### **Customizable white and black lists**

* Allow administrators to maintain a list of legitimate IDNs, domain names and words that should never be flagged (white list).

* Provide a black list of high‑risk homoglyph variants (for example known phishing domains) that automatically raise alerts.

* Enable per‑brand dictionaries for brand protection. For example, a bank may provide its product names so that the detector can recognize variants of those names.

### **API and integration**

* Expose a REST API with endpoints for single string detection (`/detect`), batch detection (`/batchDetect`), risk scoring (`/riskScore`), retrieving the current confusion list and updating custom lists.

* Support request and response in JSON format. Responses contain the original string, skeleton, detected homoglyph positions, script classification, risk score and suggested remediations.

* Provide client libraries (JavaScript, Python, Java) similar to the Codebox homoglyph search library[codebox.net](https://codebox.net/pages/homoglyph-detection#:~:text=I%20have%20tried%20to%20compile,that%20may%20be%20useful%20to) to simplify integration.

## **Competitor and existing tool analysis**

| Tool or dataset | Key features | Supported scripts and data | Limitations | Risk scoring or confidence |  
 | ***Originality.ai Homoglyph Detector*** | Offers a web‑based detector and generator. Highlights suspicious characters in real time with color‑coded script identification, displays Unicode code points and script origins, provides sliders for similarity level, zero‑width detection and interactive generation of homoglyph text[originality.ai](https://originality.ai/blog/fake-text-homoglyph-detector-and-generator#:~:text=%2A%20Real,categorizes%20homoglyphs%20by%20visual%20similarity). Covers more than twelve writing systems and over two hundred homoglyph characters[originality.ai](https://originality.ai/blog/fake-text-homoglyph-detector-and-generator#:~:text=Characters%20Covered%3A). | Latin, Cyrillic, Greek, fullwidth, mathematical symbols, Armenian, Cherokee, IPA, Latin extended, CJK, Myanmar, Malayalam and zero‑width characters[originality.ai](https://originality.ai/blog/fake-text-homoglyph-detector-and-generator#:~:text=Characters%20Covered%3A). | Intended as an educational tool; does not provide an API or risk scoring; manual use only; potential misuse for generating fake text[originality.ai](https://originality.ai/blog/fake-text-homoglyph-detector-and-generator#:~:text=Ethical%20Consideration). | No explicit risk scoring; detection is binary (presence or absence of suspicious characters). |  
 | ***ShamFinder (SimChar database)*** | Detects IDN homographs by matching characters in IDNs against confusables and SimChar, a database built by rendering characters as 32×32 bitmaps and computing the number of differing pixels; characters with Δ ≤ 4 are considered homoglyphs[arxiv.org](https://arxiv.org/pdf/1909.07539.pdf). Adds 316 new homoglyphs of basic Latin characters not in the Unicode confusables list[arxiv.org](https://arxiv.org/pdf/1909.07539.pdf). | SimChar contains 12 686 characters and 13 208 homoglyph pairs, significantly expanding the confusables list[arxiv.org](https://arxiv.org/pdf/1909.07539.pdf#:~:text=for%20IDN%2C%20%E2%80%9Cconfusables,UC%20%E2%88%A9IDNA%29%2013%2C210%2013%2C708). | Focused on domain names; does not provide real‑time user interface; algorithm is CPU‑intensive and may not scale to very large domain lists; no risk scoring; limited to pairwise comparison. | No risk scoring; binary detection based on whether characters match confusable pairs. |  
 | ***Siamese CNN (Woodbridge et al.)*** | Converts strings to images and uses a Siamese convolutional neural network to learn visual similarity. Indexes feature vectors using KD‑trees to enable fast nearest‑neighbor search. Achieves 13–45 percent improvement over baseline edit‑distance methods in area under the ROC curve[arxiv.org](https://arxiv.org/pdf/1805.09738#:~:text=homoglyphs%20are%20not%20always%20used,data%20to%20further%20future%20research). | Works with ASCII and extended scripts by rendering them into images; can learn complex visual patterns. | Requires computational resources and training data; training the model requires labelled pairs; deployment requires GPU or optimized inference. | Provides a similarity score (0–1) between pairs of names; does not provide an interpretable risk score across contexts. |  
 | ***Ambiglyph Server*** | A Java/Spring backend with a REST API. Exposes `/check` endpoint that accepts text and returns tags `<%%ambiglyph-detected>` around words containing homoglyphs and suggestions for replacements; also highlights warnings for individual letters using `<%%ambiglyph-warning>` tags. Users can manage their own word lists and white lists[raw.githubusercontent.com](https://raw.githubusercontent.com/IZOBRETATEL777/ambiglyph-server/refs/heads/master/README.md#:~:text=%2A%2AAmbiglyph%20Server%2A%2A%20,technology%20thats%20provide%20powerful%20API)[raw.githubusercontent.com](https://raw.githubusercontent.com/IZOBRETATEL777/ambiglyph-server/refs/heads/master/README.md#:~:text=This%20is%20simple%20backend%20application,ui%2Findex.html). | Uses an open database of words and homoglyph pairs; supports languages covered by the database. | Matches words using Levenshtein distance; may not detect newer Unicode scripts; limited script coverage; manual tagging via tags can be verbose. | Does not provide probabilistic scores; detection is binary (detected or not). |  
 | ***Codebox homoglyph library*** | Provides JavaScript and Java libraries to search for banned words within text using confusables. Processes Unicode code points correctly by iterating over code points rather than 16‑bit chars[codebox.net](https://codebox.net/pages/homoglyph-detection#:~:text=This%20can%20cause%20problems%20when,a%20search%20to%20be%20performed). Example: search for banned word "credit" in "Get free ϲrеdiᴛ". | Based on Unicode confusables list and additional pairs found via homoglyphs.net. | Limited to searching for specific words; does not perform global detection or risk scoring; requires developers to supply dictionaries. | No risk scoring; detection depends on presence of banned words. |  
 | ***Valimail Lookalike Finder & Bolster AI*** (domain monitoring platforms) | Provide online tools that scan newly registered domains and alert when look‑alike domains appear. Users enter a domain and the tool searches for similar names, supporting typosquatting and homoglyph variants; the service may integrate with DMARC and brand monitoring. Bolster’s service includes automated takedown of malicious domains[bolster.ai](https://bolster.ai/blog/lookalike-domain-detection#:~:text=Technology%20to%20Protect%20Your%20Business,from%20Lookalike%20Domains). | Scripts and coverage are not disclosed; primarily focused on domain names; rely on proprietary threat intelligence. | Usually closed platforms; limited customisation; may not show individual character analysis; subscription based. | Provide internal risk scores; details are proprietary. |

## **User interface and user experience requirements**

### **Input methods**

* **Single string input**: Provide a text field for users to paste or type a domain name, email address or arbitrary text. The detector should analyze the string on‑the‑fly and update the results instantly. To improve usability, support drag‑and‑drop and clipboard integration.

* **Batch processing**: Users can upload a file (CSV or JSON) containing lists of names to be analysed. The UI should show progress and allow download of results. Batch results include skeletons, detected characters and risk scores for each entry. For large lists, asynchronous processing may be necessary; the system can send email notifications when processing is complete.

* **API integration**: Provide API documentation within the UI and code snippets for different languages. Offer interactive testing console where developers can send requests and view responses. Provide authentication tokens and rate limits.

### **Result display**

* **Highlighting**: Display the original string with suspicious characters highlighted in different colours depending on their script. For example, highlight Cyrillic characters in red and Greek characters in blue. Tooltips on hover should show the character’s code point, script origin and its Latin equivalent[originality.ai](https://originality.ai/blog/fake-text-homoglyph-detector-and-generator#:~:text=%2A%20Real,categorizes%20homoglyphs%20by%20visual%20similarity).

* **Detailed analysis**: Provide a table listing each detected homoglyph pair. Columns include the index in the string, the suspicious character, its mapped Latin equivalent, the type of similarity (high, medium, low) and the script classification.

* **Risk score and severity**: Show a numeric risk score (0–100) along with severity categories (Low, Medium, High). Explain the factors influencing the score (for example number of suspicious characters, script mixing, brand affinity). Use interpretability tools to highlight which characters contributed to the score[dn.org](https://dn.org/machine-learning-models-for-homoglyph-risk-scoring/#:~:text=To%20increase%20interpretability%2C%20especially%20in,a%20top%20500%20global%20brand).

* **Remediation suggestions**: Offer suggested remediations such as the corrected string with all suspicious characters replaced by their Latin equivalents. Provide quick actions to copy the cleaned string or to reject the input. For domain registrars, display Punycode version for registration. For content moderation, display the banned word that is being disguised.

* **Statistics and filters**: Show summary statistics (for example percentage of suspicious characters, distribution of scripts)[originality.ai](https://originality.ai/blog/fake-text-homoglyph-detector-and-generator#:~:text=,tool%20categorizes%20homoglyphs%20by%20visual). Allow users to filter results by severity, script, similarity level or specific characters.

* **User feedback**: Provide a mechanism for users to mark false positives or false negatives. Store this feedback to improve the model and adjust thresholds. Support creation of custom white lists and black lists through the UI.

### **Accessibility and design considerations**

* Support both light and dark themes. Use colour‑blind friendly palettes for highlights.

* Ensure the UI is responsive for different screen sizes. For visually impaired users, provide a text only mode where suspicious characters are indicated by brackets or audio cues.

* Use tooltips and inline help to explain technical terms such as “script mixing,” “skeleton,” and “risk score.”

## **Non functional and technical requirements**

### **Performance and scalability**

* **Real time detection**: For single strings, detection should complete in under 100 milliseconds to provide immediate feedback. For batch processing of up to 1000 entries, results should be delivered within one second; for larger lists, the system should process at least 100 000 entries per minute using parallel workers.

* **Scalability**: The back‑end must support thousands of API calls per second. Use microservices and horizontal scaling to handle peak loads. Caching of known skeletons and prefix trees can speed up repeated lookups. Note that in very large environments, processing DNS queries can be computationally expensive[d3fend.mitre.org](https://d3fend.mitre.org/technique/d3f:HomoglyphDetection/#:~:text=,result%20in%20many%20false%20positives), so the architecture should support distributed processing.

* **False positives**: Legitimate companies may use non dictionary words or IDNs; therefore the system should allow adjustment of thresholds and maintain custom white lists[d3fend.mitre.org](https://d3fend.mitre.org/technique/d3f:HomoglyphDetection/#:~:text=,result%20in%20many%20false%20positives). Target a false positive rate below one percent for English‑language domains; allow localisation for other languages.

* **Latency of machine‑learning models**: Inference for the Siamese CNN or ensemble models must complete quickly (ideally \< 50 ms per string). Use GPU acceleration or quantized models for efficiency. Pre‑compute feature vectors for known brand names and store them in memory for fast nearest‑neighbour search[arxiv.org](https://arxiv.org/pdf/1805.09738#:~:text=homoglyphs%20are%20not%20always%20used,data%20to%20further%20future%20research).

### **Data storage**

* Maintain versioned confusion lists. Store the base Unicode confusables file and the extended SimChar dataset. Track updates to the Unicode standard and apply them through migrations.

* Store skeletons and risk scores for known brand domains and registered IDNs. Use a database that supports full‑text search and indexing by skeleton (for example, a key–value store or search engine).

* Store machine‑learning model weights and training data. Use MLOps practices for versioning and retraining.

* Persist user white lists, black lists and feedback. Provide data isolation per tenant to support multi‑tenancy.

### **API requirements**

* **Authentication and security**: Support OAuth or API keys for authentication. Enforce rate limits and input validation to prevent injection attacks.

* **Endpoints**:

  * `/detect` – accepts a string and returns detection results.

  * `/batchDetect` – accepts a file or array of strings and returns results asynchronously with job status.

  * `/riskScore` – returns the risk score and explanation for a given string.

  * `/confusionSets` – provides the current confusion mapping and metadata.

  * `/whiteList` and `/blackList` – manage custom lists.

* Return appropriate HTTP status codes and error messages. Provide pagination for large batch results.

### **Security and privacy**

* Sanitize all input to prevent injection vulnerabilities. Do not execute code contained in user input. Encode output before rendering.

* Protect user data with encryption at rest and in transit. Follow privacy laws by limiting storage of personally identifiable information.

* Provide auditing and logging of detection events, including user identifier (if any), input string hash, detection results and risk scores. Logs should be protected and kept only for the required retention period.

## **Functional flows**

Below is a high level flow describing how the system processes a string:

1. **Input acquisition**: The system receives a string via the UI or API. For domain names, it also determines whether the string is an IDN and decodes Punycode if necessary.

2. **Normalization**: Perform NFKD normalization and case folding. Remove combining marks and convert fullwidth characters to their canonical forms.

3. **Script detection**: Determine the script of each character using Unicode properties. Evaluate script mixing according to UTS 39’s Highly Restrictive profile. If forbidden combinations are present (for example mixing Latin and Cyrillic), mark the string as high risk[alephsecurity.com](https://alephsecurity.com/2020/07/23/revised-homograph-attacks2/#:~:text=5,show%20the%20component%20in%20punycode).

4. **Confusables mapping**: Replace each character with its Latin look‑alike from the confusion set. Generate a skeleton. Identify indices where the original character differs from its skeleton. Mark these indices as potential homoglyphs.

5. **Similarity and risk computation**:

   * Compute string distance metrics (weighted edit distance, bitmap difference, Siamese CNN embedding) relative to known brand names or dictionary words.

   * Calculate features such as number of suspicious characters, script mix ratio, character rarity and string entropy. When analyzing domain names, include contextual features like domain age and registration information[dn.org](https://dn.org/machine-learning-models-for-homoglyph-risk-scoring/#:~:text=Beyond%20visual%20similarity%2C%20machine%20learning,commerce%2C%20authentication%2C%20or%20public%20services).

   * Feed these features into a machine‑learning model to compute a risk score.[dn.org](https://dn.org/machine-learning-models-for-homoglyph-risk-scoring/#:~:text=Ensemble%20learning%20approaches%20are%20commonly,This%20score)

6. **False positive filtering**: Check the white list and context. If the domain is a known legitimate IDN, suppress the alert. Remove detections involving allowed script combinations or trivial substitutions (for example an author writing mathematics may intentionally use Greek letters).

7. **Output generation**: Assemble a response containing the original string, skeleton, list of detected homoglyphs, script classification, similarity metrics, risk score and suggestions for remediation. For UI, highlight suspicious characters and display details. For API, return JSON. If risk exceeds a configurable threshold, trigger alerts to security systems.

8. **Feedback loop**: If the user marks the detection as false positive or false negative, store this feedback. Update white lists, thresholds and retrain models accordingly.

## **Success criteria**

The success of the Homoglyph Detector product will be measured by:

* **Detection coverage**: The system accurately identifies at least two hundred distinct homoglyph characters and supports twelve or more writing systems[originality.ai](https://originality.ai/blog/fake-text-homoglyph-detector-and-generator#:~:text=Characters%20Covered%3A).

* **Low false positive and false negative rates**: Target a false positive rate below one percent while maintaining high recall. Provide adjustable thresholds and per‑language tuning to minimise erroneous alerts.

* **Performance**: Single string detection completes within 100 ms, batch detection scales to 1000 inputs per second, and machine‑learning inference remains below 50 ms per string.

* **User satisfaction**: User testing indicates that the interface is intuitive, highlights suspicious characters clearly and provides actionable remediation. Integration into registrar workflows reduces the number of homograph domains registered.

* **Adaptability**: The system can ingest updates to Unicode confusables lists and incorporate new scripts or characters within a month of their release. Machine‑learning models are retrained regularly to respond to emerging attack patterns.

## **References**

* Unicode Consortium, `confusables.txt` (examples include Latin 'a' vs Cyrillic 'а' and other pairs)[unicode.org](https://www.unicode.org/reports/tr36/confusables.txt#:~:text=%40identical%20in%20most%20fonts%20,both%20are%20representable).

* Originality.ai, Fake Text Homoglyph Detector and Generator – features and supported scripts[originality.ai](https://originality.ai/blog/fake-text-homoglyph-detector-and-generator#:~:text=%2A%20Real,categorizes%20homoglyphs%20by%20visual%20similarity)[originality.ai](https://originality.ai/blog/fake-text-homoglyph-detector-and-generator#:~:text=Characters%20Covered%3A).

* ShamFinder and SimChar dataset – expansion of confusables list and bitmap distance threshold[arxiv.orgarxiv.org](https://arxiv.org/pdf/1909.07539.pdf).

* Siamese convolutional neural network for homoglyph detection – improved detection performance[arxiv.org](https://arxiv.org/pdf/1805.09738#:~:text=homoglyphs%20are%20not%20always%20used,data%20to%20further%20future%20research).

* Machine learning risk scoring for homoglyph detection – features such as skeletonization, script mix ratio, character rarity, brand affinity and contextual features; risk score explanation[dn.org](https://dn.org/machine-learning-models-for-homoglyph-risk-scoring/#:~:text=One%20of%20the%20most%20important,high%20probability%20of%20deceptive%20intent)[dn.org](https://dn.org/machine-learning-models-for-homoglyph-risk-scoring/#:~:text=Beyond%20visual%20similarity%2C%20machine%20learning,commerce%2C%20authentication%2C%20or%20public%20services)[dn.org](https://dn.org/machine-learning-models-for-homoglyph-risk-scoring/#:~:text=Ensemble%20learning%20approaches%20are%20commonly,This%20score).

* UTS 39 Highly Restrictive profile and script mixing rules – restrictions on mixing Latin, Cyrillic and Greek scripts[alephsecurity.com](https://alephsecurity.com/2020/07/23/revised-homograph-attacks2/#:~:text=5,show%20the%20component%20in%20punycode).

* MITRE D3FEND Homoglyph Detection – notes on performance considerations and false positives[d3fend.mitre.org](https://d3fend.mitre.org/technique/d3f:HomoglyphDetection/#:~:text=,result%20in%20many%20false%20positives).

* Ambiglyph Server API features and custom word lists[raw.githubusercontent.com](https://raw.githubusercontent.com/IZOBRETATEL777/ambiglyph-server/refs/heads/master/README.md#:~:text=%2A%2AAmbiglyph%20Server%2A%2A%20,technology%20thats%20provide%20powerful%20API)[raw.githubusercontent.com](https://raw.githubusercontent.com/IZOBRETATEL777/ambiglyph-server/refs/heads/master/README.md#:~:text=This%20is%20simple%20backend%20application,ui%2Findex.html).

* Codebox homoglyph library – handling of Unicode code points and search for banned words[codebox.net](https://codebox.net/pages/homoglyph-detection#:~:text=This%20can%20cause%20problems%20when,a%20search%20to%20be%20performed).

