<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/img/odak-logo-dark.webp">
  <img src="docs/assets/img/odak-logo.webp" alt="ODAK: Olay Deneyimleme ve Akıllı Kurgu Sistemi" height="100">
</picture>
&nbsp;&nbsp;&nbsp;&nbsp;
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/img/aiarc-logo-dark.png">
  <img src="docs/assets/img/aiarc-logo.png" alt="SDÜ AIARC / YAZEM" height="72">
</picture>

# ODAK

### An immersive simulation studio in which instructors design 3D scenarios and students experience them on desktop, mobile and virtual reality

**ODAK: Olay Deneyimleme ve Akıllı Kurgu Sistemi** (Event Experience and Intelligent Scenario System)

**Developed by SDÜ AIARC / YAZEM** (Artificial Intelligence Application and Research Center, Süleyman Demirel University, Isparta, Türkiye)

[![Developed by SDÜ AIARC / YAZEM](https://img.shields.io/badge/Developed%20by-SD%C3%9C%20AIARC%20%2F%20YAZEM-B5121B)](#acknowledgments)
[![License: source-available, view only](https://img.shields.io/badge/License-Source--available%2C%20view%20only-555555)](LICENSE)
[![Interface: ten languages](https://img.shields.io/badge/Interface-10%20languages-1F5F8B)](#ten-languages)
[![Version 1.6](https://img.shields.io/badge/Version-1.6-5C4B8A)](#citation)
<br>
[![three.js r187](https://img.shields.io/badge/three.js-r187-000000?logo=threedotjs&logoColor=white)](https://threejs.org)
[![WebXR](https://img.shields.io/badge/WebXR-immersive--vr-6E4BB0)](https://immersiveweb.dev)
[![Python 3.12](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](https://www.python.org)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org)
[![llama.cpp with Gemma 4 E2B](https://img.shields.io/badge/llama.cpp-Gemma%204%20E2B-4C6E3A)](https://github.com/ggml-org/llama.cpp)

**First version: December 2026. Last update: December 2026.**

**Prof. Dr. Utku Köse**<br>
Department of Computer Engineering, Süleyman Demirel University, Isparta, Türkiye<br>
Founding Director, Artificial Intelligence Application and Research Center (AIARC / YAZEM), Süleyman Demirel University<br>
University of North Dakota, Grand Forks, USA · Universidad Panamericana, Mexico City, Mexico · Vel Tech University, Chennai, India<br>
IEEE Senior Member · ACM Professional Member

[![ORCID](https://img.shields.io/badge/ORCID-0000--0002--9652--6415-A6CE39?logo=orcid&logoColor=white)](https://orcid.org/0000-0002-9652-6415)
[![Web](https://img.shields.io/badge/Web-utkukose.com-1F5F8B)](https://www.utkukose.com)
[![GitHub](https://img.shields.io/badge/GitHub-utkukose-181717?logo=github)](https://github.com/utkukose)

**Enes Şenol**<br>
Research Developer · Undergraduate Student, Süleyman Demirel University, Isparta, Türkiye

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Enes%20%C5%9Eenol-0A66C2)](https://www.linkedin.com/in/enes-senol-aa652b242/)

**[English](#english) · [Türkçe](#turkce)**

</div>

---

<a id="english"></a>

# English

<p align="center">
<img src="docs/screenshots/en/landing.webp" width="900" alt="The ODAK start page with a short introduction in front of a blurred 3D scene, buttons for signing in and for the example scenarios, the AIARC and SDÜ logos and the visitor counter"><br>
<sub>The start page. Blurred 3D scenes from the example scenarios change behind a short introduction to the platform. The example scenarios can be examined and played without signing in, and the tools for preparing and designing scenarios open after sign-in.</sub>
</p>

## Overview

ODAK is a browser-based platform in which instructors of any discipline design scenario simulations for their students. A scenario places the student in a three-dimensional environment, such as a consultation room, a workshop, a laboratory, a construction site or a student affairs office, together with characters, objects and clues. The student explores the environment, examines objects and talks with the characters, and receives a report at the end. Scenarios cover courses, academic and career counselling, orientation and in-house training. ODAK was developed by the Artificial Intelligence Application and Research Center (AIARC / YAZEM) of Süleyman Demirel University (SDÜ) in Isparta, Türkiye, and it addresses university-level education in medicine and the health professions, engineering, the sciences, the social sciences and other fields.

The same scenario runs on a desktop computer, on a mobile device and in a virtual reality headset. The student's conversation does not use a language model. It runs on a rule-based state engine whose every reaction can be traced to explicit rules, so the student's experience is predictable, fast and private. A local language model is used only while the instructor prepares a scenario, and every item it drafts enters the scenario only after the instructor approves it. The design of the platform draws on experiential learning [1], the features of simulation that lead to effective learning [2], virtual patients in health professions education [3] and deliberate practice [4].

## Screenshots

The screenshots were taken with fictional example scenarios. The administration panel is shown in demonstration mode.

| | |
|---|---|
| <img src="docs/screenshots/en/conversation.webp" width="430" alt="A student talking with a patient in a 3D consultation room"><br><sub>A conversation in the 3D environment. The student talks by typing, by choosing suggested sentences or by voice, and the character's trust and tension change with the student's way of communicating.</sub> | <img src="docs/screenshots/en/samples.webp" width="430" alt="Example scenarios"><br><sub>76 fictional example scenarios in ten languages. Examples in the interface language are listed first, and the list can be filtered by language and field.</sub> |
| <img src="docs/screenshots/en/languages.webp" width="430" alt="The language menu"><br><sub>Turkish and English are in the first tab of the language menu; eight more languages are in a separate tab.</sub> | <img src="docs/screenshots/en/sign-in.webp" width="430" alt="Signing in with a username and password"><br><sub>Signing in. A one-time code is sent to an e-mail address, and password accounts sign in with a username and password.</sub> |
| <img src="docs/screenshots/en/prepare.webp" width="430" alt="Preparing a scenario from a script"><br><sub>Preparing a scenario from a few sentences written by the instructor. Each drafted item waits for approval.</sub> | <img src="docs/screenshots/en/design.webp" width="430" alt="The design view"><br><sub>The design view: the plan with objects and characters, the palette and the settings of the selected item.</sub> |
| <img src="docs/screenshots/en/screen-guide.webp" width="430" alt="A screen guide in the design view"><br><sub>A step-by-step screen guide in the design view. Each view has its own guide, which opens once per session and can be reopened from the top bar.</sub> | <img src="docs/screenshots/en/flow.webp" width="430" alt="The interaction flow"><br><sub>The interaction flow: rules arranged in lanes by trigger type, each with conditions and ordered effects.</sub> |
| <img src="docs/screenshots/en/approach-wizard.webp" width="430" alt="The pedagogical approach wizard"><br><sub>The pedagogical approach wizard with fourteen approaches, their sources and what each adds to the scenario.</sub> | <img src="docs/screenshots/en/pilot-analysis.webp" width="430" alt="Pilot analysis with synthetic students"><br><sub>A pilot run with a synthetic class before the scenario reaches real students.</sub> |
| <img src="docs/screenshots/en/briefing.webp" width="430" alt="The briefing"><br><sub>The briefing before the conversation, with the device options for desktop, mobile and virtual reality.</sub> | <img src="docs/screenshots/en/report.webp" width="430" alt="The conversation report"><br><sub>The report: scores, the course of trust and tension, revealed information, clues and suggestions.</sub> |
| <img src="docs/screenshots/en/object-workshop.webp" width="430" alt="The object workshop"><br><sub>The object workshop for building new 3D objects from parts or from a GLB model.</sub> | <img src="docs/screenshots/en/administration.webp" width="430" alt="The administration panel"><br><sub>The administration panel in demonstration mode.</sub> |
| <img src="docs/screenshots/en/about-guide.webp" width="430" alt="The short tour in the About section"><br><sub>The short tour in the About section, illustrated with screens of the platform in the selected language.</sub> | <img src="docs/screenshots/en/science.webp" width="430" alt="An interactive demonstration in the scientific foundations"><br><sub>The scientific foundations with formulas and interactive demonstrations. In this one, an interlocutor agent's trust, tension and hidden information respond to behaviour codes.</sub> |

## Preparing and designing a scenario

An instructor can start a scenario in four ways: from a short script, from an empty environment, from a ready-made room template or from a photo of a real place. When a script is used, the language model drafts the environment, the characters, their hidden information, the interactions between characters and the dialogues. The instructor reviews each item, accepts it, edits it or removes it, and can try the conversation before the scenario is created. Without a language model, a rule-based parser extracts the people and the key information from Turkish scripts. When a photo is used, the model identifies the room type, the surfaces and the objects that match the catalogue, and the instructor approves the result as a draft environment. People in photos are neither analysed nor added.

To keep conversations varied, the language model writes three phrasings for each field that differ in structure, length and tone rather than in a few words, and near-duplicates are removed with the engine's sentence similarity measure. For each character it also writes reactions to twenty-two communication behaviours, such as greetings, empathy at different levels of trust, closed questions, short listening responses, judgemental remarks and jargon. For each behaviour the model sees an example of what the student says and the reply from the general reply bank, and it rewrites that reply in the character's own voice. Lines that read as if the student were speaking, copies of the student's example and copies of the general replies are filtered out. Once approved, these reactions are used before the general reply bank. When the dialogues of an existing character are enriched, the new phrasings are added to the existing ones rather than replacing them. During play, every set of phrasings starts at a random position, so a scenario played again does not open with the same sentences.

In the design view the instructor arranges walls, doors, furniture and devices on a grid plan. The catalogue holds 79 objects and 19 room templates. Walls and floors take photo-based finishes, and uploaded images can be placed on objects, on walls or as a standing board. Characters are human models whose body, face, hair, skin tone, clothing and posture can be adjusted. Missing objects can be built in the object workshop from simple parts or imported as GLB models, and approved objects can be shared with all instructors through a common library.

## Agents and the conversation engine

Characters are modelled as agents that perceive their surroundings and respond according to their internal state [5]. ODAK uses four agent types. The interlocutor is the person the student talks with and guides through the conversation. The witness does not talk with the student, but it is affected by other agents and reacts when thresholds are reached. The passive agent gives no feedback; the student acts on it, for example on an unconscious patient or a training manikin. The guide is an experienced colleague who gives hints from general to specific when the student asks for them.

Each statement of the student is first coded into communication behaviours, such as open and closed questions, empathy and reflection, summarising, judgement, premature advice, assurance of confidentiality and use of jargon. The 19 behaviour codes draw on the communication skills described in motivational interviewing and its treatment integrity coding [6, 7, 8]. The codes change the character's trust and tension. Every hidden information item has a threshold, keywords and example questions, and it is revealed when the trust of its owner passes the threshold and the student touches the subject. Before that point the character gives an evasive answer or an indirect hint. A student who joins a scenario as themselves rather than in a professional role is also protected: expressions of crisis are detected in all ten languages and the student is directed to real sources of support.

In the example scenarios, the suggested statements are written separately for each scenario and character. Each character answers greetings, assurances of confidentiality, empathy, summaries, affirmations, judgemental or accusatory statements and the closing of the conversation in its own words, and a selected plan or piece of news receives a reply written for that statement. A selected suggestion addresses only the topic or hidden information it targets, so it does not reveal information that the student has not yet heard. Summaries and plans are offered only after the information they rely on has been revealed, and a plan offered before trust has formed is still met as premature advice.

Students can also type their own sentences. In the example scenarios, a typed sentence is compared with the suggested statements through character trigram and word stem overlap. When the similarity is high enough, the sentence is handled with the intent of the matching statement: it reaches the same topic or hidden information, receives the same reply and is removed from the list of suggestions. A stricter threshold applies when the sentence touches information that has not yet been revealed and when the matching statement is a greeting, an assurance of confidentiality or a closing.

Short acknowledgements such as "yes, maybe", "uh huh" or "I see" are recognised in all ten languages. In conversation such continuers pass the turn back to the speaker [50], so the character continues: it hints at a concern that has not yet been raised or goes on talking in line with its level of trust, and after the third acknowledgement in a row it hands the turn back to the student. A statement that matches no keyword is also met with a continuation rather than a request for clarification. The character says that it did not understand only when the input is not written in the script of the scenario's language or contains no meaningful words.

When the student can both type and choose suggested sentences, the suggestions are not shown in full from the start. The student first forms their own sentence, and the support follows the contingent tutoring rule: it rises by one level when the student struggles and falls by one level when the student makes progress with their own sentences [51, 52]. Signs of struggle include a statement that the engine cannot relate to the scenario, a judgemental or accusatory statement, a series of closed questions, an evasive reply from the character, a marked drop in trust and several turns without progress. The first level is a strategy hint chosen from the state of the conversation, the second shows two example sentences that fit the hint, and the third shows all suggestions. The student can also ask for the next level. The report shows the highest level reached, the number of requests and the number of sentences chosen from the suggestions. On devices that use suggested sentences only, such as a virtual reality headset, the student cannot type, so the first level shows three options, one of which is a statement to avoid; a strategy hint, five options and finally all suggestions follow as the student struggles or asks for more. Instructors can instead show all suggestions throughout the conversation.

## Interaction flow

The interaction flow connects objects, characters and time. Each interaction has a trigger, optional conditions and effects that are applied in order. There are 17 trigger types, among them examining, picking up or showing an object, approaching a place, starting a conversation, saying a keyword, showing a communication behaviour, a change in trust or tension, applying an action to a passive agent and requesting a hint. There are 11 condition types and 18 effect types, such as a character speaking, changes in trust and tension, lowering a revelation threshold, revealing information, a character entering, leaving or walking, showing or hiding an object, a sound, a notification, a variable, a critical step with a score, a wait and the end of the scenario. Variables act as counters and flags. A matrix view defines what happens when a given object is shown to a given character. Rule-based or language model suggestions and eight ready-made patterns help the instructor, and suggestions run in the student's session only after approval.

## Pedagogical approaches

An instructor can apply one of fourteen source-based teaching approaches to a course or in-house training scenario. The wizard adds the approach's steps, a briefing addition, conversation topics and interaction suggestions, and, if needed, a character or an object. ODAK then tracks the steps through the student's statements and the interactions of the scenario, and the report shows which steps were taken and in which order.

| Approach | Field | Sources |
|---|---|---|
| SPIKES: breaking bad news | Health professions | [11] |
| Calgary–Cambridge guide | Health professions | [12, 13] |
| Motivational interviewing (OARS) | Health professions | [6, 8] |
| Teach-back | Health professions | [14] |
| SBAR structured communication | Health professions | [15] |
| SNAPPS case presentation | Health professions | [16] |
| Crisis resource management: closed-loop communication | Health professions | [17, 18] |
| WHO Surgical Safety Checklist | Health professions | [19] |
| Root cause analysis (5 Whys and fishbone) | Engineering | [20, 21, 22] |
| Requirements elicitation interview | Engineering | [23] |
| Hazard identification and risk assessment (Fine–Kinney) | Engineering | [24, 25, 26] |
| Problem-based learning | Any field | [27, 28] |
| Cognitive apprenticeship: modelling, coaching and fading | Any field | [29, 30] |
| Deliberate practice | Any field | [4, 31] |

## Desktop, mobile and virtual reality

On the desktop the student walks with the keyboard and the mouse. On mobile devices touch controls are used. In a virtual reality headset the scenario opens through WebXR, and the instructor chooses thumbstick walking or teleportation, snap or smooth turning, standing or seated use and a narrowed field of view during movement to reduce discomfort. For each device the instructor also chooses how the student talks: by typing, with suggested sentences or with both. Characters can speak their lines with the browser's speech synthesis. The virtual reality support aims at the properties of immersion that strengthen the sense of presence [9], and the interface is kept plain to avoid unnecessary cognitive load [10].

## Reports and analyses

At the end of a scenario the student receives a report with the total score, the revealed information, the examined clues, the communication score, the course of trust and tension, the steps of the pedagogical approach and suggestions for improvement. Debriefing questions follow the PEARLS framework [32] and the debriefing with good judgement approach [33]. In the example scenarios, the report also contains the key points of a solution: a short account of what lies behind the case, the foci that the student reached or missed with a way forward for each missed one, and a description of a good solution. The report can be downloaded as a file.

Alongside trust and tension, every example scenario follows a scenario-specific scale grounded in the literature. Examples are the patient's condition with the ABCDE approach [42], change talk in motivational interviewing [6, 8], the completeness of the clinical picture [13], readiness to hear bad news [11], the risk level with the Fine-Kinney method [24, 25] and the clarification of a root cause [20, 21]. Other scales follow the likelihood of continuing studies [43], reorientation to life after a loss [44], the likelihood of agreement in a negotiation [45], psychological safety in a team [46], the working alliance in counselling [47], surgical safety [19], reporting integrity [48] and living safely at home [49]. A scale responds to behaviour codes, revealed information, topics discussed, actions, examined clues and elapsed time. The report shows its course, the band reached, the events that affected it most and its sources. Instructors can add such scales to their own scenarios from sixteen literature-based templates and adjust every effect.

For the instructor, the class analysis treats every hidden information item, clue and step as an item. It reports item difficulty and discrimination with upper and lower groups [34, 35], KR-20 reliability [36, 37], communication indicators based on MITI [7, 8], the agreement between the expected and the applied order of steps with Kendall's tau-b [38, 39], process measures and a learning curve with Cohen's dz [40]. Before a scenario is given to students, it can be tried with a synthetic class whose behaviour is generated with logistic probabilities that depend on a skill parameter, similar to the ability parameter of item response theory [41]. The pilot does not replace real student data; it shows early whether items discriminate and how difficulty is distributed.

## Guides and scientific foundations

The About section contains a short tour of the platform, its scientific foundations and its developers. The tour follows the main screens in the order of a session and shows them in the selected language. The scientific foundations explain the models behind ODAK with formulas and interactive demonstrations. The reader can follow the experiential learning cycle [1] and talk with an interlocutor agent whose trust, tension and hidden information respond to behaviour codes. A conversation can also be built from statements, and its reflection-to-question ratio, share of open questions and communication score are calculated as in the report [7, 8]. Further demonstrations show the hint ladder of a guide agent, item difficulty, discrimination and KR-20 reliability in a small class [34, 35, 36], the order of steps applied to a passive agent with Kendall's tau-b [38, 39] and a synthetic class [41].

Signed-in users also find a step-by-step screen guide in every view and in every section of the administration panel. A guide opens on its own once per session for each screen. It can be set not to open on its own again, and the guide button in the top bar reopens it at any time.

## Ten languages

The interface is available in Turkish, English, Spanish, French, German, Italian, Chinese, Japanese, Russian and Hindi. Turkish and English are in the first tab of the language menu, and the other eight are offered in a separate tab. On the first visit, the interface opens in the first of the browser's preferred languages that ODAK supports, and in English if there is none. A language chosen from the menu is remembered on that browser. Every scenario has its own language. A new scenario is created in the interface language by default, and editing continues in that language or in English. The student always sees the scenario, the briefing and the report in the scenario's language. The state engine works with a separate vocabulary and rule set for each language; in Japanese, the hiragana, katakana, full-width and half-width forms of a word are matched as well. The example library contains 76 fictional scenarios across the ten languages. The tour, the screen guides and the demonstrations of the scientific foundations are also available in all ten languages, and the images of the tour show the platform in each language.

## Sharing, export and administration

A scenario can be exported as a single HTML file that runs offline, or as a SCORM 1.2 package for learning management systems such as Moodle, Canvas and Blackboard. On the server, instructors can share a scenario with a private link for chosen people and course students, or with a public link, and can see the results of completed attempts. Instructors open courses with six-character join codes and give scenarios as assignments. Scenarios can be submitted to an open catalogue for all students or to a library from which instructors make copies, and a personal data scan flags expressions that may belong to real people before an administrator decides.

Users sign in with a six-digit one-time code sent to their e-mail address. Accounts with a username and password are also available. The main user is defined in the server configuration, and administrators can create further password accounts in the administration panel. Passwords are stored as scrypt hashes, and repeated failed attempts pause sign-in for that username. Visitors who do not sign in can examine and play the example scenarios. Instructors apply through a form and are given an account only after an administrator reviews the application. The administration panel covers applications, users, institutions, the open catalogue, the libraries, sharing links, the language model's usage quotas, system messages, bulk e-mail and an audit log.

## Architecture

```mermaid
flowchart LR
    subgraph B["Browser"]
        UI["Single-page interface<br/>start · prepare · design · play · report<br/>administration · about · screen guides"]
        ENG["State engine<br/>behaviour codes · trust and tension<br/>hidden information · ten languages"]
        FLOW["Interaction flow<br/>triggers · conditions · effects"]
        W3D["3D world<br/>three.js r187 · WebXR · speech"]
        AN["Analyses<br/>item analysis · KR-20 · MITI<br/>Kendall tau-b · Cohen dz"]
    end
    subgraph S["Institution server"]
        WEB["nginx<br/>static site"]
        API["ODAK server<br/>Python 3.12 standard library"]
        DB[("SQLite<br/>accounts · scenarios · courses<br/>results · audit")]
        LLM["llama.cpp<br/>Gemma 4 E2B on CPU<br/>authoring only"]
    end
    MAIL["University mail server<br/>one-time sign-in codes"]
    LMS["Learning management system<br/>SCORM 1.2"]
    UI --> ENG
    UI --> FLOW
    UI --> W3D
    UI --> AN
    UI -->|"HTTPS"| WEB
    WEB --> API
    API --> DB
    API -->|"drafts for approval"| LLM
    API --> MAIL
    UI -->|"export"| LMS
```

The interface is written in plain JavaScript modules that are combined into a single page, with a three.js r187 bundle for the 3D world and WebXR for virtual reality. The state engine, the interaction flow and the analyses run in the browser, which is why an exported scenario works offline. The ODAK server is a single Python 3.12 program that uses only the standard library, with SQLite for storage and SMTP for e-mail. The language model is Gemma 4 E2B served by llama.cpp on the server's processor, so scripts and photos do not leave the institution and no GPU is needed. The services run in Docker containers behind the institution's web server. The 3D furniture, human models and surface textures come from the CC0 libraries of KayKit, MakeHuman and ambientCG.

## About this repository

This repository publishes the interface source code of ODAK for visibility and as a record of its authorship. It contains the modules in `src/`: the state engine and its language rules (`engine.js`, `dil.js`, `diller.js`), the interaction flow (`akis.js`, `akisduzen.js`), the pedagogical approaches (`pedagoji.js`), the analyses (`analiz.js`), the preparation and design views, the 3D world and the play mode, the report, export and sharing, the administration panel, the in-app guide (`bilgi.js`), the screen guides (`rehber.js`) and the demonstrations of the scientific foundations (`bilim.js`). The identifiers and comments in the code are in Turkish. The repository does not contain the page shell and its styles, the object and template catalogue and the response banks (`data.js`), the example scenarios, the translation dictionary, the 3D models, textures and icons, the ODAK server and its database schema, the deployment configuration, the operational documentation, the test suite or the internal tools. The platform therefore cannot be run from this repository, and running it in any form requires written permission (see [License](#license)).

## How the platform was developed

The platform was developed through human-AI collaboration. Human intellectual knowledge and expertise are its fundamental starting point. The developers set its educational design, the agent model, the conversation engine, the choice of pedagogical approaches and their sources, the measurement methods and every decision about privacy, and they guided and supervised every stage of the work. Code and texts were produced with the help of AI tools under the developers' direction and were reviewed and tested by them. The 3D models and textures come from open CC0 libraries, and the object icons were rendered from these models. The final version is presented only after the developers' review and approval. Inside the platform, the local language model only drafts material for the instructor, and nothing it writes reaches a student without the instructor's approval.

## License

This repository is source-available. It is not open source. The code may be viewed, read and cited, but installing, running, hosting, copying, modifying or distributing the platform, using its content elsewhere or using it to train AI models requires the prior written permission of the copyright holders. The full terms are in [LICENSE](LICENSE), in English and in Turkish. Requests can be sent to Prof. Dr. Utku Köse (utkukose@sdu.edu.tr).

Copyright © 2026 Utku Köse and Enes Şenol. All rights reserved.

## Citation

If you refer to the platform, please cite it as follows. A machine-readable citation is in `CITATION.cff`.

```bibtex
@software{kose_senol_2026_odak,
  author    = {K{\"o}se, Utku and {\c{S}}enol, Enes},
  title     = {{ODAK: Event Experience and Intelligent Scenario System, an Immersive Simulation Studio for Higher Education}},
  year      = {2026},
  month     = dec,
  version   = {1.6},
  publisher = {GitHub},
  url       = {https://github.com/utkukose/ODAK-Immersive-Simulation-Studio}
}
```

## References

1. Kolb, D. A. (1984). *Experiential learning: Experience as the source of learning and development*. Prentice-Hall.
2. Issenberg, S. B., McGaghie, W. C., Petrusa, E. R., Gordon, D. L., & Scalese, R. J. (2005). Features and uses of high-fidelity medical simulations that lead to effective learning: A BEME systematic review. *Medical Teacher, 27*(1), 10–28.
3. Cook, D. A., Erwin, P. J., & Triola, M. M. (2010). Computerized virtual patients in health professions education: A systematic review and meta-analysis. *Academic Medicine, 85*(10), 1589–1602.
4. Ericsson, K. A. (2004). Deliberate practice and the acquisition and maintenance of expert performance in medicine and related domains. *Academic Medicine, 79*(10 Suppl.), S70–S81.
5. Wooldridge, M., & Jennings, N. R. (1995). Intelligent agents: Theory and practice. *The Knowledge Engineering Review, 10*(2), 115–152.
6. Miller, W. R., & Rollnick, S. (2013). *Motivational interviewing: Helping people change* (3rd ed.). Guilford Press.
7. Moyers, T. B., Martin, T., Manuel, J. K., Miller, W. R., & Ernst, D. (2010). *Revised global scales: Motivational Interviewing Treatment Integrity 3.1.1 (MITI 3.1.1)*. Unpublished manuscript, University of New Mexico.
8. Moyers, T. B., Rowell, L. N., Manuel, J. K., Ernst, D., & Houck, J. M. (2016). The Motivational Interviewing Treatment Integrity code (MITI 4): Rationale, preliminary reliability and validity. *Journal of Substance Abuse Treatment, 65*, 36–42.
9. Slater, M., & Wilbur, S. (1997). A framework for immersive virtual environments (FIVE): Speculations on the role of presence in virtual environments. *Presence: Teleoperators and Virtual Environments, 6*(6), 603–616.
10. Sweller, J. (1988). Cognitive load during problem solving: Effects on learning. *Cognitive Science, 12*(2), 257–285.
11. Baile, W. F., Buckman, R., Lenzi, R., Glober, G., Beale, E. A., & Kudelka, A. P. (2000). SPIKES: A six-step protocol for delivering bad news: Application to the patient with cancer. *The Oncologist, 5*(4), 302–311.
12. Kurtz, S. M., & Silverman, J. D. (1996). The Calgary-Cambridge Referenced Observation Guides: An aid to defining the curriculum and organizing the teaching in communication training programmes. *Medical Education, 30*(2), 83–89.
13. Kurtz, S., Silverman, J., Benson, J., & Draper, J. (2003). Marrying content and process in clinical method teaching: Enhancing the Calgary-Cambridge guides. *Academic Medicine, 78*(8), 802–809.
14. Schillinger, D., Piette, J., Grumbach, K., Wang, F., Wilson, C., Daher, C., Leong-Grotz, K., Castro, C., & Bindman, A. B. (2003). Closing the loop: Physician communication with diabetic patients who have low health literacy. *Archives of Internal Medicine, 163*(1), 83–90.
15. Haig, K. M., Sutton, S., & Whittington, J. (2006). SBAR: A shared mental model for improving communication between clinicians. *Joint Commission Journal on Quality and Patient Safety, 32*(3), 167–175.
16. Wolpaw, T. M., Wolpaw, D. R., & Papp, K. K. (2003). SNAPPS: A learner-centered model for outpatient education. *Academic Medicine, 78*(9), 893–898.
17. Härgestam, M., Lindkvist, M., Brulin, C., Jacobsson, M., & Hultin, M. (2013). Communication in interdisciplinary teams: Exploring closed-loop communication during in situ trauma team training. *BMJ Open, 3*(10), e003525.
18. Gaba, D. M., Howard, S. K., Fish, K. J., Smith, B. E., & Sowb, Y. A. (2001). Simulation-based training in anesthesia crisis resource management (ACRM): A decade of experience. *Simulation & Gaming, 32*(2), 175–193.
19. Haynes, A. B., Weiser, T. G., Berry, W. R., Lipsitz, S. R., Breizat, A.-H. S., Dellinger, E. P., Herbosa, T., Joseph, S., Kibatala, P. L., Lapitan, M. C. M., Merry, A. F., Moorthy, K., Reznick, R. K., Taylor, B., & Gawande, A. A. (2009). A surgical safety checklist to reduce morbidity and mortality in a global population. *New England Journal of Medicine, 360*(5), 491–499.
20. Ohno, T. (1988). *Toyota production system: Beyond large-scale production*. Productivity Press.
21. Ishikawa, K. (1986). *Guide to quality control* (2nd rev. ed.). Asian Productivity Organization.
22. Card, A. J. (2017). The problem with '5 whys'. *BMJ Quality & Safety, 26*(8), 671–677.
23. Ferrari, A., Spoletini, P., & Gnesi, S. (2016). Ambiguity and tacit knowledge in requirements elicitation interviews. *Requirements Engineering, 21*(3), 333–355.
24. Fine, W. T. (1971). Mathematical evaluations for controlling hazards. *Journal of Safety Research, 3*(4), 157–166.
25. Kinney, G. F., & Wiruth, A. D. (1976). *Practical risk analysis for safety management* (NWC Technical Publication 5865). Naval Weapons Center.
26. İş Sağlığı ve Güvenliği Risk Değerlendirmesi Yönetmeliği [Regulation on occupational health and safety risk assessment]. (2012, December 29). *Resmî Gazete* (No. 28512).
27. Barrows, H. S. (1996). Problem-based learning in medicine and beyond: A brief overview. *New Directions for Teaching and Learning, 1996*(68), 3–12.
28. Hmelo-Silver, C. E. (2004). Problem-based learning: What and how do students learn? *Educational Psychology Review, 16*(3), 235–266.
29. Collins, A., Brown, J. S., & Holum, A. (1991). Cognitive apprenticeship: Making thinking visible. *American Educator, 15*(3), 6–11, 38–46.
30. Wood, D., Bruner, J. S., & Ross, G. (1976). The role of tutoring in problem solving. *Journal of Child Psychology and Psychiatry, 17*(2), 89–100.
31. Ericsson, K. A. (2008). Deliberate practice and acquisition of expert performance: A general overview. *Academic Emergency Medicine, 15*(11), 988–994.
32. Eppich, W., & Cheng, A. (2015). Promoting Excellence and Reflective Learning in Simulation (PEARLS): Development and rationale for a blended approach to health care simulation debriefing. *Simulation in Healthcare, 10*(2), 106–115.
33. Rudolph, J. W., Simon, R., Dufresne, R. L., & Raemer, D. B. (2006). There's no such thing as "nonjudgmental" debriefing: A theory and method for debriefing with good judgment. *Simulation in Healthcare, 1*(1), 49–55.
34. Kelley, T. L. (1939). The selection of upper and lower groups for the validation of test items. *Journal of Educational Psychology, 30*(1), 17–24.
35. Ebel, R. L., & Frisbie, D. A. (1991). *Essentials of educational measurement* (5th ed.). Prentice Hall.
36. Kuder, G. F., & Richardson, M. W. (1937). The theory of the estimation of test reliability. *Psychometrika, 2*(3), 151–160.
37. Nunnally, J. C. (1978). *Psychometric theory* (2nd ed.). McGraw-Hill.
38. Kendall, M. G. (1938). A new measure of rank correlation. *Biometrika, 30*(1–2), 81–93.
39. Kendall, M. G. (1945). The treatment of ties in ranking problems. *Biometrika, 33*(3), 239–251.
40. Cohen, J. (1988). *Statistical power analysis for the behavioral sciences* (2nd ed.). Lawrence Erlbaum Associates.
41. Lord, F. M. (1980). *Applications of item response theory to practical testing problems*. Lawrence Erlbaum Associates.
42. Thim, T., Krarup, N. H. V., Grove, E. L., Rohde, C. V., & Løfgren, B. (2012). Initial assessment and treatment with the Airway, Breathing, Circulation, Disability, Exposure (ABCDE) approach. *International Journal of General Medicine, 5*, 117–121.
43. Tinto, V. (1975). Dropout from higher education: A theoretical synthesis of recent research. *Review of Educational Research, 45*(1), 89–125.
44. Stroebe, M., & Schut, H. (1999). The dual process model of coping with bereavement: Rationale and description. *Death Studies, 23*(3), 197–224.
45. Fisher, R., Ury, W., & Patton, B. (2011). *Getting to yes: Negotiating agreement without giving in* (3rd ed.). Penguin Books.
46. Edmondson, A. (1999). Psychological safety and learning behavior in work teams. *Administrative Science Quarterly, 44*(2), 350–383.
47. Bordin, E. S. (1979). The generalizability of the psychoanalytic concept of the working alliance. *Psychotherapy: Theory, Research & Practice, 16*(3), 252–260.
48. Steneck, N. H. (2006). Fostering integrity in research: Definitions, current knowledge, and future directions. *Science and Engineering Ethics, 12*(1), 53–74.
49. Gillespie, L. D., Robertson, M. C., Gillespie, W. J., Sherrington, C., Gates, S., Clemson, L., & Lamb, S. E. (2012). Interventions for preventing falls in older people living in the community. *Cochrane Database of Systematic Reviews, 2012*(9), Article CD007146.
50. Schegloff, E. A. (1982). Discourse as an interactional achievement: Some uses of 'uh huh' and other things that come between sentences. In D. Tannen (Ed.), *Analyzing discourse: Text and talk* (pp. 71–93). Georgetown University Press.
51. Wood, D., Wood, H., & Middleton, D. (1978). An experimental evaluation of four face-to-face teaching strategies. *International Journal of Behavioral Development, 1*(2), 131–147.
52. van de Pol, J., Volman, M., & Beishuizen, J. (2010). Scaffolding in teacher–student interaction: A decade of research. *Educational Psychology Review, 22*(3), 271–296.

## Acknowledgments

The platform was developed by the Artificial Intelligence Application and Research Center (AIARC / YAZEM) of Süleyman Demirel University. The developers thank Süleyman Demirel University for its support of the center's work on artificial intelligence in education.

---

<a id="turkce"></a>

# Türkçe

<p align="center">
<img src="docs/screenshots/tr/landing.webp" width="900" alt="Bulanık bir 3B sahnenin önünde kısa tanıtım paneli, sisteme giriş ve örnek olay düğmeleri, AIARC ve SDÜ logoları ve ziyaretçi sayacıyla ODAK başlangıç sayfası"><br>
<sub>Başlangıç sayfası. Kısa tanıtım panelinin arkasında örnek olaylardan alınan bulanık 3B sahneler sırayla değişir. Örnek olaylar sisteme giriş gerekmeden incelenip oynanabilir; olay hazırlama ve tasarım araçları ise sisteme girişten sonra açılır.</sub>
</p>

## Genel bakış

ODAK, her alandan öğretim elemanının öğrencileri için olay benzetimleri tasarladığı, tarayıcıda çalışan bir platformdur. Bir olay öğrenciyi muayene odası, atölye, laboratuvar, şantiye ya da öğrenci işleri bürosu gibi üç boyutlu bir ortama karakterler, nesneler ve ipuçlarıyla birlikte yerleştirir. Öğrenci ortamı dolaşır, nesneleri inceler ve karakterlerle görüşür; olayın sonunda bir rapor alır. Olaylar derslerin yanı sıra akademik ve kariyer danışmanlığını, oryantasyonu ve kurum içi eğitimi de kapsar. ODAK, Süleyman Demirel Üniversitesi (SDÜ) Yapay Zeka Uygulama ve Araştırma Merkezi (YAZEM / AIARC) tarafından geliştirilmiştir ve tıp ve sağlık bilimleri, mühendislik, fen bilimleri, sosyal bilimler ve diğer alanlardaki üniversite düzeyindeki eğitime yöneliktir.

Aynı olay masaüstü bilgisayarda, mobil cihazda ve sanal gerçeklik gözlüğünde çalışır. Öğrencinin görüşmesinde dil modeli kullanılmaz. Görüşme, her tepkisi açık kurallara kadar izlenebilen kural tabanlı bir durum motoruyla yürütülmektedir; bu sayede öğrencinin deneyimi öngörülebilir, hızlı ve mahremiyete uygun kalır. Yerel dil modeli yalnızca öğretim elemanı olayı hazırlarken kullanılır ve modelin önerdiği her öğe, öğretim elemanı onayladıktan sonra olaya girer. Platformun tasarımı deneyimsel öğrenmeye [1], benzetimin etkili öğrenmeye yol açan özelliklerine [2], sağlık eğitiminde sanal hastalara [3] ve bilinçli uygulamaya [4] dayanmaktadır.

## Ekran görüntüleri

Ekran görüntüleri kurgusal örnek olaylarla alınmıştır. Yönetim paneli tanıtım kipinde gösterilmektedir.

| | |
|---|---|
| <img src="docs/screenshots/tr/conversation.webp" width="430" alt="Üç boyutlu muayene odasında bir hastayla görüşen öğrenci"><br><sub>Üç boyutlu ortamda bir görüşme. Öğrenci karakterle yazarak, önerilen cümleleri seçerek ya da sesle konuşur; karakterin güveni ve gerginliği öğrencinin iletişim biçimine göre değişir.</sub> | <img src="docs/screenshots/tr/samples.webp" width="430" alt="Örnek olaylar"><br><sub>On dilde 76 kurgusal örnek olay. Arayüz dilindeki örnekler önce listelenir; liste dile ve alana göre süzülebilir.</sub> |
| <img src="docs/screenshots/tr/languages.webp" width="430" alt="Dil menüsü"><br><sub>Türkçe ve İngilizce dil menüsünün ilk sekmesindedir; diğer sekiz dil ayrı bir sekmede yer alır.</sub> | <img src="docs/screenshots/tr/sign-in.webp" width="430" alt="Kullanıcı adı ve parolayla sisteme giriş"><br><sub>Sisteme giriş. E-posta adresine tek kullanımlık bir kod gönderilir; parolalı hesaplarda sisteme giriş için kullanıcı adı ve parola kullanılır.</sub> |
| <img src="docs/screenshots/tr/prepare.webp" width="430" alt="Senaryodan olay hazırlama"><br><sub>Öğretim elemanının yazdığı birkaç cümleden olay hazırlama. Taslaktaki her öğe onay bekler.</sub> | <img src="docs/screenshots/tr/design.webp" width="430" alt="Tasarım görünümü"><br><sub>Tasarım görünümü: Nesneler ve karakterlerle plan, palet ve seçili öğenin ayarları.</sub> |
| <img src="docs/screenshots/tr/screen-guide.webp" width="430" alt="Tasarım görünümünde ekran rehberi"><br><sub>Tasarım görünümünde adım adım ekran rehberi. Her görünümün kendi rehberi vardır; rehber bir oturumda bir kez kendiliğinden açılır ve üst çubuktan yeniden açılabilir.</sub> | <img src="docs/screenshots/tr/flow.webp" width="430" alt="Etkileşim akışı"><br><sub>Etkileşim akışı: Tetik türüne göre şeritlere yerleşen, koşulları ve sıralı etkileri olan kurallar.</sub> |
| <img src="docs/screenshots/tr/approach-wizard.webp" width="430" alt="Pedagojik yaklaşım sihirbazı"><br><sub>On dört yaklaşım, kaynakları ve her birinin olaya ekledikleriyle pedagojik yaklaşım sihirbazı.</sub> | <img src="docs/screenshots/tr/pilot-analysis.webp" width="430" alt="Sentetik sınıfla pilot çözümleme"><br><sub>Olay gerçek öğrencilere ulaşmadan önce sentetik bir sınıfla yapılan pilot uygulama.</sub> |
| <img src="docs/screenshots/tr/briefing.webp" width="430" alt="Brifing"><br><sub>Görüşmeden önceki brifing ve masaüstü, mobil ve sanal gerçeklik için cihaz seçenekleri.</sub> | <img src="docs/screenshots/tr/report.webp" width="430" alt="Görüşme raporu"><br><sub>Rapor: Puanlar, güven ve gerginliğin seyri, açılan bilgiler, ipuçları ve öneriler.</sub> |
| <img src="docs/screenshots/tr/object-workshop.webp" width="430" alt="Nesne atölyesi"><br><sub>Parçalardan ya da bir GLB modelinden yeni 3B nesneler oluşturmak için nesne atölyesi.</sub> | <img src="docs/screenshots/tr/administration.webp" width="430" alt="Yönetim paneli"><br><sub>Tanıtım kipinde yönetim paneli.</sub> |
| <img src="docs/screenshots/tr/about-guide.webp" width="430" alt="Hakkında bölümündeki kısa tur"><br><sub>Hakkında bölümündeki kısa tur; görseller platformu seçili dilde gösterir.</sub> | <img src="docs/screenshots/tr/science.webp" width="430" alt="Bilimsel temellerde etkileşimli bir gösterim"><br><sub>Formüller ve etkileşimli gösterimlerle bilimsel temeller. Bu gösterimde muhatap etmenin güveni, gerginliği ve gizli bilgisi davranış kodlarına göre değişir.</sub> |

## Olayın hazırlanması ve tasarımı

Öğretim elemanı bir olaya dört yoldan başlayabilir: Kısa bir senaryodan, boş bir ortamdan, hazır bir oda şablonundan ya da gerçek bir mekânın fotoğrafından. Senaryo kullanıldığında dil modeli ortamın, karakterlerin, karakterlerin gizli bilgilerinin, karakterler arası etkileşimlerin ve diyalogların taslağını çıkarır. Öğretim elemanı her öğeyi inceler, kabul eder, düzenler ya da çıkarır ve olayı oluşturmadan önce görüşmeyi deneyebilir. Dil modeli olmadığında kural tabanlı bir ayrıştırıcı Türkçe senaryolardaki kişileri ve temel bilgileri çıkarır. Fotoğraf kullanıldığında model oda türünü, yüzeyleri ve katalogla eşleşen nesneleri belirler; öğretim elemanı sonucu bir ortam taslağı olarak onaylar. Fotoğraftaki kişiler çözümlenmez ve ortama eklenmez.

Görüşmelerin tek düze olmaması için dil modeli her alan için birkaç sözcükle değil, cümle yapısı, uzunluk ve ton bakımından ayrışan üç söyleyiş yazar. Birbirine çok benzeyen söyleyişler motorun cümle benzerliği ölçüsüyle elenir. Her karakter için ayrıca selamlaşma, güven düzeyine göre empati, kapalı soru, kısa dinleme sözleri, yargılayıcı ifade ve teknik terim gibi yirmi iki iletişim davranışına tepkiler yazılır. Dil modeli her davranış için öğrencinin örnek sözünü ve genel yanıt bankasındaki karşılığı görür ve bu yanıtı karakterin ağzından yeniden yazar. Öğrencinin ağzından yazılmış görünen satırlar, öğrencinin örnek sözünün kopyaları ve genel yanıtların kopyaları elenir. Onaylanan tepkiler genel yanıt bankasının önüne geçer. Var olan bir karakterin diyalogları zenginleştirildiğinde yeni söyleyişler mevcutların yerine geçmez, onlara eklenir. Oyun sırasında her söyleyiş dizisi rastgele bir sıradan başlar. Böylece yeniden oynanan bir olayda karakter aynı cümlelerle açmaz.

Tasarım görünümünde öğretim elemanı duvarları, kapıları, mobilyaları ve cihazları ızgara biçimindeki bir plan üzerinde düzenler. Katalogda 79 nesne ve 19 oda şablonu bulunmaktadır. Duvarlar ve zeminler fotoğraf tabanlı kaplamalarla kaplanır; yüklenen görseller nesnelerin üzerine, duvara ya da ayakta duran bir pano olarak yerleştirilebilir. Karakterler; boyu, yüzü, saçı, ten rengi, kıyafeti ve duruşu ayarlanabilen insan modelleridir. Katalogda bulunmayan nesneler nesne atölyesinde basit parçalardan oluşturulabilir ya da GLB modeli olarak içe aktarılabilir; onaylanan nesneler ortak kütüphane aracılığıyla bütün öğretim elemanlarıyla paylaşılabilir.

## Etmenler ve görüşme motoru

Karakterler, çevrelerini algılayan ve kendi iç durumlarına göre tepki veren etmenler olarak modellenmiştir [5]. ODAK dört etmen türü kullanır. Muhatap etmen, öğrencinin görüştüğü ve görüşme boyunca yönlendirdiği kişidir. Tanık etmen öğrenciyle konuşmaz; diğer etmenlerden etkilenir ve eşiklere ulaşıldığında tepki verir. Edilgen etmen dönüt vermez; öğrenci, bilinci kapalı bir hasta ya da bir eğitim maketi gibi bu etmenin üzerinde işlem yapar. Rehber etmen ise öğrenci istediğinde genelden özele ipuçları veren deneyimli bir meslektaştır.

Öğrencinin her ifadesi önce açık ve kapalı soru, empati ve yansıtma, özetleme, yargılama, erken tavsiye, gizlilik güvencesi ve teknik terim kullanımı gibi iletişim davranışlarına kodlanır. On dokuz davranış kodu, motivasyonel görüşmede ve bu görüşmenin uygulama niteliğini ölçen kodlama sisteminde tanımlanan iletişim becerilerine dayanır [6, 7, 8]. Kodlar karakterin güvenini ve gerginliğini değiştirir. Her gizli bilginin bir eşiği, anahtar sözcükleri ve örnek soruları vardır; bilgi, sahibinin güveni eşiği aştığında ve öğrenci konuya değindiğinde açılır. O noktaya kadar karakter kaçamak bir yanıt ya da dolaylı bir ima verir. Bir meslek rolü üstlenmeden, kendisi olarak olaya katılan öğrenci de korunur: Kriz ifadeleri on dilde algılanır ve öğrenci gerçek destek kaynaklarına yönlendirilir.

Örnek olaylarda öneri olarak sunulan cümleler her olay ve karakter için ayrı yazılmıştır. Her karakter selamlaşmaya, gizlilik güvencesine, empatiye, özetlemeye, onaylamaya, yargılayıcı ya da suçlayıcı ifadelere ve görüşmenin kapanışına kendi sözleriyle karşılık verir; seçilen bir plan ya da haber, o cümle için yazılmış bir yanıtla karşılanır. Seçilen öneri yalnızca hedeflediği konuyu ya da gizli bilgiyi ele alır; böylece öğrencinin henüz duymadığı bir bilgi açığa çıkmaz. Özet ve plan cümleleri dayandıkları bilgiler açıldıktan sonra önerilir. Güven oluşmadan sunulan plan yine erken tavsiye olarak karşılanır.

Öğrenci kendi cümlelerini de yazabilir. Örnek olaylarda yazılan cümle, karakter üçlüleri ve sözcük kökleri üzerinden önerilen cümlelerle karşılaştırılmaktadır. Benzerlik yeterli düzeydeyse cümle, benzediği önerinin amacıyla işlenir: Aynı konuya ya da gizli bilgiye ulaşır, aynı yanıtı alır ve öneri listesinden çıkar. Cümle henüz açılmamış bir bilgiye değindiğinde ve benzeyen öneri bir karşılama, gizlilik güvencesi ya da kapanış cümlesi olduğunda daha yüksek bir eşik uygulanır.

"Evet, olabilir", "Hı hı", "Anladım" gibi kısa onaylar on dilde tanınır. Konuşmada bu tür işaretler sözü yeniden konuşana bırakır [50]; bu nedenle karakter konuşmayı sürdürür: Henüz değinilmemiş bir kaygısını ima eder ya da güven düzeyine uygun biçimde anlatmaya devam eder, art arda üçüncü kısa onayda ise sözü öğrenciye bırakır. Hiçbir anahtar sözcükle eşleşmeyen bir bildirim cümlesi de açıklama isteğiyle değil, konuşmanın sürdürülmesiyle karşılanmaktadır. Karakter yalnızca olayın dilinin yazısıyla yazılmamış ya da anlamlı sözcük içermeyen ifadelerde anlamadığını söyler.

Öğrenci hem yazarak hem de önerilen cümlelerle konuşabiliyorsa öneriler baştan bütünüyle gösterilmez. Öğrenci önce kendi cümlesini kurar. Destek koşullu öğretim kuralına göre ayarlanır: Öğrenci zorlandığında bir kademe artar, kendi cümleleriyle ilerlediğinde bir kademe azalır [51, 52]. Zorlanma işaretleri arasında motorun olayla ilişkilendiremediği ifade, yargılayıcı ya da suçlayıcı söz, art arda kapalı sorular, karakterin kaçamak yanıtı, güvende belirgin düşüş ve birkaç tur boyunca ilerleme olmaması yer alır. İlk kademede konuşmanın durumuna göre seçilen bir strateji ipucu, ikinci kademede bu ipucuna uygun iki örnek cümle, üçüncü kademede bütün öneriler görünür. Öğrenci bir sonraki kademeyi kendisi de isteyebilir. Raporda ulaşılan en yüksek kademe, öneri isteği sayısı ve önerilerden seçilen cümle sayısı yer alır. Sanal gerçeklik gözlüğü gibi yalnızca önerilen cümlelerle konuşulan cihazlarda öğrenci yazamadığı için ilk kademede biri kaçınılması gereken bir söz olan üç seçenek görünür; öğrenci zorlandıkça ya da daha fazlasını istedikçe strateji ipucu, beş seçenek ve en sonunda bütün öneriler açılır. Öğretim elemanı önerilerin görüşme boyunca bütünüyle gösterilmesini de seçebilir.

## Etkileşim akışı

Etkileşim akışı nesneleri, karakterleri ve zamanı birbirine bağlar. Her etkileşimin bir tetiği, isteğe bağlı koşulları ve sırayla uygulanan etkileri vardır. On yedi tetik türü arasında bir nesnenin incelenmesi, alınması ya da gösterilmesi, bir yere yaklaşılması, görüşmenin başlaması, bir anahtar sözcüğün söylenmesi, bir iletişim davranışının gösterilmesi, güvende ya da gerginlikte değişim, edilgen etmene eylem uygulanması ve ipucu istenmesi bulunur. On bir koşul türü ve on sekiz etki türü yer almaktadır; etkiler arasında karakterin konuşması, güven ve gerginlik değişimi, açılma eşiğinin düşürülmesi, bilginin açılması, karakterin ortama girmesi, ortamdan çıkması ya da yürümesi, nesnenin gösterilmesi ya da gizlenmesi, ses, bildirim, değişken, puanlı kritik adım, bekleme ve olayın sonlanması sayılabilir. Değişkenler sayaç ve bayrak işlevi görür. Matris görünümünde belirli bir nesne belirli bir karaktere gösterildiğinde ne olacağı tanımlanır. Kural tabanlı ya da dil modeliyle hazırlanan öneriler ve sekiz hazır kalıp öğretim elemanına yardımcı olur; öneriler ancak onaylandıktan sonra öğrencinin oturumunda çalışır.

## Pedagojik yaklaşımlar

Öğretim elemanı ders ya da kurum içi eğitim olaylarına kaynaklarla desteklenen on dört öğretim yaklaşımından birini uygulayabilir. Sihirbaz, yaklaşımın adımlarını, brifinge bir ek, konuşma konularını ve etkileşim önerilerini, gerekirse de bir karakter ya da nesneyi olaya ekler. ODAK bu adımları öğrencinin ifadelerinden ve olaydaki etkileşimlerden izler; rapor, hangi adımların hangi sırayla atıldığını gösterir.

| Yaklaşım | Alan | Kaynaklar |
|---|---|---|
| SPIKES: Kötü haber verme | Tıp ve sağlık | [11] |
| Calgary–Cambridge görüşme rehberi | Tıp ve sağlık | [12, 13] |
| Motivasyonel görüşme (OARS) | Tıp ve sağlık | [6, 8] |
| Geri anlattırma (teach-back) | Tıp ve sağlık | [14] |
| SBAR ile yapılandırılmış iletişim | Tıp ve sağlık | [15] |
| SNAPPS ile vaka sunumu | Tıp ve sağlık | [16] |
| Ekip kaynak yönetimi: Kapalı döngü iletişim | Tıp ve sağlık | [17, 18] |
| Güvenli cerrahi kontrol listesi | Tıp ve sağlık | [19] |
| Kök neden analizi (5 Neden ve balık kılçığı) | Mühendislik | [20, 21, 22] |
| Gereksinim belirleme görüşmesi | Mühendislik | [23] |
| Tehlike tanımlama ve risk değerlendirmesi (Fine–Kinney) | Mühendislik | [24, 25, 26] |
| Probleme dayalı öğrenme | Her alan | [27, 28] |
| Bilişsel çıraklık: Modelleme, koçluk ve geri çekilme | Her alan | [29, 30] |
| Bilinçli uygulama | Her alan | [4, 31] |

## Masaüstü, mobil ve sanal gerçeklik

Masaüstünde öğrenci klavye ve fareyle dolaşır. Mobil cihazlarda dokunmatik denetimler kullanılır. Sanal gerçeklik gözlüğünde olay WebXR ile açılır; öğretim elemanı kol çubuğuyla yürüme ya da ışınlanma, adımlı ya da yumuşak dönüş, ayakta ya da oturarak kullanım ve bulantıyı azaltmak için hareket sırasında görüş alanının daraltılması seçeneklerini belirler. Öğretim elemanı her cihaz için öğrencinin nasıl konuşacağını da seçer: Yazarak, hazır cümlelerle ya da ikisiyle birlikte. Karakterler sözlerini tarayıcının ses sentezi ile seslendirebilir. Sanal gerçeklik desteği, bulunma duygusunu güçlendiren sürükleyicilik özelliklerini hedefler [9]; arayüz ise gereksiz bilişsel yükten kaçınmak için yalın tutulmuştur [10].

## Raporlar ve çözümlemeler

Olayın sonunda öğrenci; toplam puanı, açılan bilgileri, incelenen ipuçlarını, iletişim puanını, güven ve gerginliğin seyrini, pedagojik yaklaşımın adımlarını ve gelişim önerilerini içeren bir rapor alır. Çözümleme soruları PEARLS çerçevesini [32] ve iyi yargıyla çözümleme yaklaşımını [33] izler. Örnek olaylarda rapor ayrıca çözüm odaklarını içerir: Olayın arka planını kısaca açıklayan bir özet, öğrencinin ulaştığı ve ulaşamadığı odaklar ile ulaşılamayan her odak için izlenebilecek yol ve iyi bir çözümün tanımı. Rapor dosya olarak indirilebilir.

Her örnek olay, güven ve gerginliğin yanında literatüre dayanan, olaya özgü bir ölçeği de izler. ABCDE yaklaşımıyla hastanın durumu [42], motivasyonel görüşmede değişim konuşması [6, 8], klinik tablonun bütünlüğü [13], kötü haberi almaya hazırlık [11], Fine-Kinney yöntemiyle risk düzeyi [24, 25] ve kök nedenin aydınlanması [20, 21] bu ölçeklerin örnekleridir. Diğer ölçekler öğrenimi sürdürme olasılığını [43], kayıptan sonra yaşama yeniden yönelmeyi [44], müzakerede anlaşma olasılığını [45], ekipte psikolojik güvenliği [46], danışmada çalışma ittifakını [47], ameliyat güvenliğini [19], raporlama dürüstlüğünü [48] ve evde güvenli yaşamı [49] izlemektedir. Ölçek; davranış kodlarından, açılan bilgilerden, konuşulan konulardan, eylemlerden, incelenen ipuçlarından ve geçen süreden etkilenir. Raporda ölçeğin seyri, ulaşılan dilim, değeri en çok etkileyen olaylar ve kaynaklar gösterilir. Öğretim elemanı kendi olaylarına bu ölçekleri literatüre dayalı on altı şablondan ekleyebilir ve her etkiyi düzenleyebilir.

Öğretim elemanı için sınıf çözümlemesi her gizli bilgiyi, ipucunu ve adımı bir madde olarak ele alır. Çözümleme; üst ve alt gruplarla madde güçlüğünü ve ayırt ediciliğini [34, 35], KR-20 güvenirliğini [36, 37], MITI'ye dayanan iletişim göstergelerini [7, 8], beklenen ve uygulanan adım sırası arasındaki uyumu Kendall tau-b ile [38, 39], süreç ölçülerini ve Cohen dz ile öğrenme eğrisini [40] raporlar. Bir olay öğrencilere verilmeden önce, davranışı madde tepki kuramındaki yetenek parametresine benzer bir beceri parametresine bağlı lojistik olasılıklarla üretilen sentetik bir sınıfla denenebilir [41]. Pilot uygulama gerçek öğrenci verisinin yerini tutmaz; maddelerin ayırt edip etmediğini ve güçlüğün nasıl dağıldığını erken aşamada gösterir.

## Rehberler ve bilimsel temeller

Hakkında bölümünde platformun kısa turu, bilimsel temelleri ve geliştiricileri yer alır. Kısa tur, ana ekranları bir oturumdaki sıralarıyla ve seçili dilde tanıtır. Bilimsel temeller bölümü, ODAK'ın dayandığı modelleri formüller ve etkileşimli gösterimlerle açıklamaktadır. Gösterimlerde deneyimsel öğrenme döngüsü [1] izlenebilir ve güveni, gerginliği ve gizli bilgisi davranış kodlarına göre değişen bir muhatap etmenle konuşulabilir. Sözlerden kurulan bir görüşmenin yansıtma-soru oranı, açık soru payı ve iletişim puanı da rapordakiyle aynı biçimde hesaplanır [7, 8]. Diğer gösterimler rehber etmenin ipucu merdivenini, küçük bir sınıfta madde güçlüğünü, ayırt ediciliğini ve KR-20 güvenirliğini [34, 35, 36], edilgen etmene uygulanan adımların sırasını Kendall tau-b ile [38, 39] ve sentetik bir sınıfı [41] ele almaktadır.

Sisteme girişten sonra her görünümde ve yönetim panelinin her bölümünde adım adım bir ekran rehberi de sunulmaktadır. Rehber, her ekran için bir oturumda bir kez kendiliğinden açılır. Rehberin kendiliğinden açılması kapatılabilir; üst çubuktaki rehber düğmesi rehberi her zaman yeniden açar.

## On dil

Arayüz Türkçe, İngilizce, İspanyolca, Fransızca, Almanca, İtalyanca, Çince, Japonca, Rusça ve Hintçe olarak kullanılabilir. Türkçe ve İngilizce dil menüsünün ilk sekmesinde yer alır; diğer sekiz dil ayrı bir sekmede sunulur. İlk ziyarette arayüz, tarayıcının tercih ettiği diller arasında ODAK'ın desteklediği ilk dille açılır; bu dillerden hiçbiri yoksa İngilizce kullanılır. Menüden seçilen dil o tarayıcıda saklanır. Her olayın kendi dili vardır. Yeni bir olay varsayılan olarak arayüz dilinde oluşturulur ve düzenleme o dilde ya da İngilizcede sürdürülür. Öğrenci olayı, brifingi ve raporu her zaman olayın dilinde görür. Durum motoru her dil için ayrı bir sözlük ve kural kümesiyle çalışmaktadır; Japoncada bir sözcüğün hiragana, katakana, tam genişlikli ve yarım genişlikli yazımları da eşleştirilir. Örnek kitaplığında on dile dağılmış 76 kurgusal olay bulunmaktadır. Kısa tur, ekran rehberleri ve bilimsel temellerdeki gösterimler de on dilin tamamında sunulur; turdaki görseller platformu her dilde gösterir.

## Paylaşım, dışa aktarma ve yönetim

Bir olay, internet bağlantısı olmadan çalışan tek bir HTML dosyası olarak ya da Moodle, Canvas ve Blackboard gibi öğrenme yönetim sistemleri için SCORM 1.2 paketi olarak dışa aktarılabilir. Sunucuda öğretim elemanları bir olayı yalnızca seçilen kişilerin ve ders öğrencilerinin açabildiği gizli bir bağlantıyla ya da herkese açık bir bağlantıyla paylaşabilir ve tamamlanan denemelerin sonuçlarını görebilir. Öğretim elemanları altı karakterli katılım kodlarıyla ders açar ve olayları ödev olarak verir. Olaylar bütün öğrencilere açık olan açık kataloğa ya da öğretim elemanlarının kopya alabildiği kütüphaneye gönderilebilir; yönetici karar vermeden önce kişisel veri taraması gerçek kişilere ait olabilecek ifadeleri işaretler.

Sisteme giriş için e-posta adresine altı haneli, tek kullanımlık bir kod gönderilir. Kullanıcı adı ve parolayla kullanılan hesaplar da bulunmaktadır. Ana kullanıcı sunucu yapılandırmasında tanımlanır; yöneticiler yönetim panelinden başka parolalı hesaplar da açabilir. Parolalar scrypt özetleri olarak saklanır; bir kullanıcı adı için art arda hatalı denemeler yapıldığında o hesapla giriş bir süre durdurulur. Sisteme giriş olmadan da örnek olaylar incelenip oynanabilir. Öğretim elemanları bir başvuru formu doldurur ve hesap ancak yönetici başvuruyu inceledikten sonra açılır. Yönetim paneli başvuruları, kullanıcıları, kurumları, açık kataloğu, kütüphaneleri, paylaşım bağlantılarını, dil modelinin kullanım paylarını, sistem iletilerini, toplu e-postayı ve denetim kaydını kapsar.

## Mimari

```mermaid
flowchart LR
    subgraph B["Tarayıcı"]
        UI["Tek sayfalık arayüz<br/>başlangıç · hazırla · tasarla · oyna · rapor<br/>yönetim · hakkında · ekran rehberleri"]
        ENG["Durum motoru<br/>davranış kodları · güven ve gerginlik<br/>gizli bilgiler · on dil"]
        FLOW["Etkileşim akışı<br/>tetikler · koşullar · etkiler"]
        W3D["3B dünya<br/>three.js r187 · WebXR · ses"]
        AN["Çözümlemeler<br/>madde çözümlemesi · KR-20 · MITI<br/>Kendall tau-b · Cohen dz"]
    end
    subgraph S["Kurum sunucusu"]
        WEB["nginx<br/>durağan site"]
        API["ODAK sunucusu<br/>Python 3.12 standart kitaplığı"]
        DB[("SQLite<br/>hesaplar · olaylar · dersler<br/>sonuçlar · denetim")]
        LLM["llama.cpp<br/>işlemcide Gemma 4 E2B<br/>yalnızca hazırlık"]
    end
    MAIL["Üniversite e-posta sunucusu<br/>tek kullanımlık giriş kodları"]
    LMS["Öğrenme yönetim sistemi<br/>SCORM 1.2"]
    UI --> ENG
    UI --> FLOW
    UI --> W3D
    UI --> AN
    UI -->|"HTTPS"| WEB
    WEB --> API
    API --> DB
    API -->|"onaya sunulan taslaklar"| LLM
    API --> MAIL
    UI -->|"dışa aktarma"| LMS
```

Arayüz, tek bir sayfada birleştirilen düz JavaScript modülleriyle yazılmıştır; 3B dünya için three.js r187 paketi, sanal gerçeklik için WebXR kullanılır. Durum motoru, etkileşim akışı ve çözümlemeler tarayıcıda çalışır; dışa aktarılan bir olayın internet bağlantısı olmadan çalışabilmesi bu sayede mümkündür. ODAK sunucusu, yalnızca standart kitaplığı kullanan tek bir Python 3.12 programıdır; veriler SQLite ile saklanır, e-postalar SMTP ile gönderilir. Dil modeli, sunucunun işlemcisinde llama.cpp ile çalışan Gemma 4 E2B modelidir; bu nedenle senaryolar ve fotoğraflar kurum dışına çıkmaz ve GPU gerekmez. Hizmetler, kurumun web sunucusunun arkasında Docker kapsayıcılarında çalışmaktadır. 3B mobilyalar, insan modelleri ve yüzey dokuları KayKit, MakeHuman ve ambientCG'nin CC0 lisanslı kitaplıklarından alınmıştır.

## Bu depo hakkında

Bu depo, ODAK'ın arayüz kaynak kodunu görünürlük sağlamak ve geliştiricilerini kayda geçirmek amacıyla yayımlamaktadır. Depoda `src/` klasöründeki modüller yer alır: Durum motoru ve dil kuralları (`engine.js`, `dil.js`, `diller.js`), etkileşim akışı (`akis.js`, `akisduzen.js`), pedagojik yaklaşımlar (`pedagoji.js`), çözümlemeler (`analiz.js`), hazırlık ve tasarım görünümleri, 3B dünya ve oynatma kipi, rapor, dışa aktarma ve paylaşım, yönetim paneli, uygulama içi kılavuz (`bilgi.js`), ekran rehberleri (`rehber.js`) ve bilimsel temellerdeki gösterimler (`bilim.js`). Koddaki adlar ve açıklamalar Türkçedir. Depoda sayfa iskeleti ve stilleri, nesne ve şablon kataloğu ile yanıt bankaları (`data.js`), örnek olaylar, çeviri sözlüğü, 3B modeller, dokular ve simgeler, ODAK sunucusu ve veritabanı şeması, kurulum yapılandırması, işletim belgeleri, sınamalar ve iç araçlar bulunmaz. Bu nedenle platform bu depodan çalıştırılamaz; platformun herhangi bir biçimde çalıştırılması yazılı izne bağlıdır (bkz. [Lisans](#lisans)).

## Platformun geliştirilme süreci

Platform, insan ve yapay zekâ iş birliğiyle geliştirilmiştir. İnsan entelektüel birikimi ve uzmanlığı platformun temel çıkış noktasıdır. Eğitsel tasarım, etmen modeli, görüşme motoru, pedagojik yaklaşımların ve kaynaklarının seçimi, ölçme yöntemleri ve mahremiyete ilişkin bütün kararlar geliştiricilere aittir; geliştiriciler çalışmanın her aşamasını yönlendirmiş ve denetlemiştir. Kod ve metinler, geliştiricilerin yönlendirmesiyle yapay zekâ araçlarından yararlanılarak üretilmiş, geliştiriciler tarafından gözden geçirilmiş ve sınanmıştır. 3B modeller ve dokular açık CC0 kitaplıklarından alınmış, nesne simgeleri bu modellerden oluşturulmuştur. Nihai sürüm ancak geliştiricilerin incelemesi ve onayından sonra sunulmaktadır. Platformun içindeki yerel dil modeli yalnızca öğretim elemanı için taslak hazırlar; modelin yazdığı hiçbir şey öğretim elemanının onayı olmadan öğrenciye ulaşmaz.

<a id="lisans"></a>

## Lisans

Bu depo açık kaynaklı değildir, yalnızca kaynağı görülebilir bir depodur. Kod görüntülenebilir ve okunabilir, koda atıf yapılabilir. Buna karşılık platformun kurulması, çalıştırılması, barındırılması, kopyalanması, değiştirilmesi ya da dağıtılması, içeriğinin başka yerde kullanılması ve yapay zekâ modellerinin eğitiminde kullanılması hak sahiplerinin önceden vereceği yazılı izne bağlıdır. Koşulların tamamı İngilizce ve Türkçe olarak [LICENSE](LICENSE) dosyasında yer almaktadır. Talepler Prof. Dr. Utku Köse'ye (utkukose@sdu.edu.tr) iletilebilir.

Telif Hakkı © 2026 Utku Köse ve Enes Şenol. Tüm hakları saklıdır.

## Atıf

Platformdan söz edilirken platforma atıf yapılmasını rica ederiz. Makinece okunabilir atıf bilgileri `CITATION.cff` dosyasında yer almaktadır. Platformun BibTeX kaydına İngilizce bölümdeki [Citation](#citation) başlığından ulaşılabilir.

## Kaynakça

Kaynakların tam listesi İngilizce bölümdeki [References](#references) başlığı altında yer almaktadır. Metinde köşeli parantez içinde verilen numaralar bu listedeki kaynaklara karşılık gelir.

## Teşekkür

Platform, Süleyman Demirel Üniversitesi Yapay Zeka Uygulama ve Araştırma Merkezi (YAZEM / AIARC) tarafından geliştirilmiştir. Geliştiriciler, YAZEM'in eğitimde yapay zekâ alanındaki çalışmalarına verdiği destek için Süleyman Demirel Üniversitesi'ne teşekkür eder.

---

<div align="center">

**Prof. Dr. Utku Köse · Enes Şenol**<br>
Artificial Intelligence Application and Research Center (AIARC / YAZEM) · Süleyman Demirel University · Isparta, Türkiye<br>
[utkukose.com](https://www.utkukose.com) · [ORCID 0000-0002-9652-6415](https://orcid.org/0000-0002-9652-6415) · [github.com/utkukose](https://github.com/utkukose)

<sub>Copyright © 2026 Utku Köse and Enes Şenol. All rights reserved. Source-available, view only.</sub>

</div>
