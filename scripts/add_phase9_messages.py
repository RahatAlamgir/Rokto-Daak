"""One-off helper: adds the Phase 9 message keys to messages/bn.json and messages/en.json.

Run from the project root:  python scripts/add_phase9_messages.py
Safe to run again: it overwrites only the keys it owns.
"""
import json

reports = {
    "bn": {
        "reportUser": "এই সদস্যকে রিপোর্ট করুন", "reportRequest": "এই ডাক রিপোর্ট করুন",
        "title": "রিপোর্ট করুন", "description": "কী সমস্যা, জানান। আমরা দেখব। আপনার নাম অন্যদের দেখানো হবে না।",
        "reasonLegend": "রিপোর্টের কারণ", "details": "বিস্তারিত", "detailsPlaceholder": "আরও কিছু বলার থাকলে লিখুন (ঐচ্ছিক)",
        "cancel": "বাদ দিন", "send": "রিপোর্ট পাঠান", "sending": "পাঠানো হচ্ছে…", "sent": "ধন্যবাদ। আপনার রিপোর্ট পেয়েছি।",
        "reasons": {"fake_request": "ভুয়া ডাক", "asking_money": "টাকা চাইছে", "harassment": "বিরক্ত বা হয়রানি করছে",
                    "wrong_info": "ভুল তথ্য", "other": "অন্য কিছু"},
    },
    "en": {
        "reportUser": "Report this member", "reportRequest": "Report this request",
        "title": "Report", "description": "Tell us what's wrong and we'll look into it. Other people won't see your name.",
        "reasonLegend": "Reason for the report", "details": "Details", "detailsPlaceholder": "Anything else we should know? (optional)",
        "cancel": "Cancel", "send": "Send report", "sending": "Sending…", "sent": "Thank you. We got your report.",
        "reasons": {"fake_request": "Fake request", "asking_money": "Asking for money", "harassment": "Harassment",
                    "wrong_info": "Wrong information", "other": "Something else"},
    },
}

settings = {
    "bn": {
        "title": "সেটিংস", "system": "ডিভাইস অনুযায়ী", "light": "দিন", "dark": "রাত",
        "changePassword": "পাসওয়ার্ড বদলান", "passwordChanged": "পাসওয়ার্ড বদলানো হয়েছে।",
        "deleteTitle": "অ্যাকাউন্ট মুছুন",
        "deleteText": "আপনার নাম, ছবি, ফোন নম্বর ও পরিচয় মুছে যাবে এবং খোলা ডাকগুলো বাতিল হবে। এটি ফেরানো যায় না।",
        "deleteButton": "আমার অ্যাকাউন্ট মুছুন", "deleteConfirmTitle": "সত্যিই মুছবেন?",
        "deleteConfirmText": "নিশ্চিত করতে নিচে {word} লিখুন।", "deleteTypeLabel": "নিশ্চিত করতে {word} লিখুন",
        "deleteConfirmButton": "চিরতরে মুছুন", "deleting": "মোছা হচ্ছে…", "cancel": "বাদ দিন",
    },
    "en": {
        "title": "Settings", "system": "System", "light": "Light", "dark": "Dark",
        "changePassword": "Change password", "passwordChanged": "Your password was changed.",
        "deleteTitle": "Delete account",
        "deleteText": "Your name, photo, phone number and details are erased and your open requests are cancelled. This can't be undone.",
        "deleteButton": "Delete my account", "deleteConfirmTitle": "Delete for good?",
        "deleteConfirmText": "Type {word} below to confirm.", "deleteTypeLabel": "Type {word} to confirm",
        "deleteConfirmButton": "Delete forever", "deleting": "Deleting…", "cancel": "Cancel",
    },
}

errors = {
    "bn": {"reasonRequired": "একটি কারণ বেছে নিন", "detailsRequired": "দু-এক কথায় কী হয়েছে লিখুন",
           "detailsLong": "সর্বোচ্চ ৪০০ অক্ষর", "cannotReportOwn": "নিজেকে বা নিজের ডাক রিপোর্ট করা যায় না।",
           "alreadyReported": "আপনি আগেই রিপোর্ট করেছেন।", "samePassword": "নতুন পাসওয়ার্ড আগেরটির থেকে আলাদা হতে হবে।"},
    "en": {"reasonRequired": "Choose a reason", "detailsRequired": "Add a few words about what happened",
           "detailsLong": "At most 400 characters", "cannotReportOwn": "You can't report yourself or your own request.",
           "alreadyReported": "You already reported this.", "samePassword": "The new password must be different from the old one."},
}

app = {
    "bn": {
        "notFoundTitle": "পাতাটি খুঁজে পাওয়া যায়নি", "notFoundText": "লিংকটি ভুল হতে পারে, অথবা পাতাটি আর নেই।",
        "errorTitle": "কিছু একটা ভুল হয়েছে", "errorText": "আবার চেষ্টা করুন। সমস্যা থাকলে একটু পরে আসুন।",
        "retry": "আবার চেষ্টা করুন", "goHome": "হোমে ফিরুন", "loading": "লোড হচ্ছে…", "skip": "মূল অংশে যান",
    },
    "en": {
        "notFoundTitle": "Page not found", "notFoundText": "The link may be wrong, or the page is gone.",
        "errorTitle": "Something went wrong", "errorText": "Please try again. If it keeps happening, come back in a little while.",
        "retry": "Try again", "goHome": "Back to home", "loading": "Loading…", "skip": "Skip to content",
    },
}

pages = {
    "bn": {
        "updated": "সর্বশেষ হালনাগাদ: ডিসেম্বর ২০২৬",
        "howItWorks": {
            "title": "কীভাবে কাজ করে", "intro": "রক্ত ডাক একটি বিনামূল্যের ওয়েবসাইট। কেউ রক্ত খুঁজলে ডাক দেন, আর রক্তদাতারা সাড়া দেন।",
            "sections": [
                {"title": "১. ডাক দিন", "body": "রক্তের গ্রুপ, হাসপাতাল, কত ব্যাগ ও কখন লাগবে, লিখে ডাক পোস্ট করুন। আপনার এলাকার মিল থাকা দাতারা নোটিফিকেশন পান।"},
                {"title": "২. দাতা রাজি হন", "body": "দাতা “আমি দেব” চাপলে শুধু তখনই তাঁর সঙ্গে আপনার ফোন নম্বর আদান-প্রদান হয়। নম্বর কখনো সবার সামনে দেখানো হয় না।"},
                {"title": "৩. রক্তদান ও রেটিং", "body": "রক্তদান হলে ডাকদাতা তা নিশ্চিত করেন। এরপর দুজনেই একে অপরকে ১–৫ তারা দিতে পারেন, যাতে সবার ভরসা বাড়ে।"},
                {"title": "দাতা খুঁজতে চান?", "body": "“ডোনার” পাতায় রক্তের গ্রুপ ও জেলা দিয়ে খুঁজে সরাসরি একজনকে ডাক পাঠাতে পারেন।"},
            ],
        },
        "eligibility": {
            "title": "কারা রক্ত দিতে পারেন", "intro": "এগুলো সাধারণ নির্দেশনা। রক্তদানের চূড়ান্ত সিদ্ধান্ত নেন ব্লাড ব্যাংক বা ডাক্তার।",
            "sections": [
                {"title": "বয়স", "body": "সাধারণত ১৮ থেকে ৬০ বছর।"},
                {"title": "দুই দানের মাঝে বিরতি", "body": "শেষ রক্তদানের পর অন্তত ১২০ দিন (৪ মাস) অপেক্ষা করুন। এই সময় পার হলে আপনার প্রোফাইলে “আবার দিতে পারবেন” দেখা যাবে।"},
                {"title": "শরীর ভালো থাকা", "body": "যেদিন রক্ত দেবেন, সেদিন নিজেকে সুস্থ মনে হতে হবে। অসুস্থ বোধ করলে বা কোনো সন্দেহ থাকলে ব্লাড ব্যাংকের ডাক্তারকে জিজ্ঞেস করুন।"},
                {"title": "মনে রাখবেন", "body": "রক্তের বিনিময়ে টাকা দেওয়া বা নেওয়া উচিত নয়। কেউ টাকা চাইলে তাকে রিপোর্ট করুন।"},
            ],
        },
        "about": {
            "title": "আমাদের কথা", "intro": "রক্ত ডাক বাংলাদেশের মানুষের জন্য একটি বিনামূল্যের, স্বেচ্ছাসেবী উদ্যোগ।",
            "sections": [
                {"title": "কেন", "body": "জরুরি সময়ে রক্ত খুঁজতে গিয়ে অনেকে ফেসবুকে পোস্ট ও ফোনে ফোনে সময় হারান। আমরা চাই ডাক দ্রুত সঠিক মানুষের কাছে পৌঁছাক।"},
                {"title": "বিনামূল্যে, চিরকাল", "body": "এখানে কোনো ফি, বিজ্ঞাপন বা রক্ত কেনাবেচা নেই। রক্তদান স্বেচ্ছায় ও বিনামূল্যে।"},
                {"title": "আপনার সাহায্য", "body": "ভুল কিছু দেখলে রিপোর্ট করুন, আর পরিচিতদের ওয়েবসাইটটির কথা জানান।"},
            ],
        },
        "privacy": {
            "title": "গোপনীয়তা", "intro": "আপনার তথ্য কী রাখা হয় এবং কে দেখতে পায়, এখানে সহজ ভাষায় বলা হলো।",
            "sections": [
                {"title": "আমরা কী রাখি", "body": "নাম, ইমেইল, রক্তের গ্রুপ, জেলা/উপজেলা, ফোন নম্বর, ঐচ্ছিক ছবি ও ছোট পরিচয়, আপনার ডাক, সাড়া ও রেটিং।"},
                {"title": "সবাই কী দেখে", "body": "নাম, ছবি, রক্তের গ্রুপ, এলাকা, রক্তদানের সংখ্যা, রেটিং ও রিভিউ। ইমেইল ও ফোন নম্বর সবার সামনে দেখানো হয় না।"},
                {"title": "ফোন নম্বর কে দেখে", "body": "শুধু একটি ডাকের ডাকদাতা ও যে দাতারা সেই ডাকে রাজি হয়েছেন, তাঁরা একে অপরের নম্বর দেখতে পান।"},
                {"title": "আপনার নিয়ন্ত্রণ", "body": "প্রোফাইল থেকে তথ্য বদলাতে পারেন এবং সেটিংস থেকে অ্যাকাউন্ট মুছে ফেলতে পারেন। বিজ্ঞাপনদাতা বা তৃতীয় পক্ষের কাছে আপনার তথ্য বিক্রি করা হয় না।"},
            ],
        },
        "terms": {
            "title": "শর্তাবলি", "intro": "রক্ত ডাক ব্যবহার করলে আপনি এই শর্তগুলো মেনে নিচ্ছেন।",
            "sections": [
                {"title": "সত্য তথ্য দিন", "body": "ডাক ও প্রোফাইলে সঠিক তথ্য দিন। ভুয়া ডাক দেওয়া নিষেধ।"},
                {"title": "টাকা নয়", "body": "রক্তের বিনিময়ে টাকা বা উপহার চাওয়া বা দেওয়া নিষেধ। এমন কিছু দেখলে রিপোর্ট করুন।"},
                {"title": "সম্মান", "body": "অন্যদের হয়রানি বা বিরক্ত করা যাবে না। নিয়ম ভাঙলে অ্যাকাউন্ট বন্ধ হতে পারে।"},
                {"title": "চিকিৎসা পরামর্শ নয়", "body": "এই সাইট ডাক্তারের পরামর্শ নয়। রক্তদান বা গ্রহণের সিদ্ধান্ত ব্লাড ব্যাংক বা ডাক্তারের।"},
                {"title": "দায়", "body": "আমরা মানুষকে যোগাযোগ করিয়ে দিই। কেউ ডাকে সাড়া দেবেন বা রক্ত পাওয়া যাবে, এমন নিশ্চয়তা দিতে পারি না।"},
            ],
        },
    },
    "en": {
        "updated": "Last updated: December 2026",
        "howItWorks": {
            "title": "How it works", "intro": "Rokto Daak is a free website. People who need blood post a call, and donors respond.",
            "sections": [
                {"title": "1. Post a call", "body": "Enter the blood group, hospital, how many bags and when. Matching donors nearby get a notification."},
                {"title": "2. A donor accepts", "body": "Only when a donor taps “I'll donate” do you and the donor see each other's phone number. Numbers are never shown publicly."},
                {"title": "3. Donate and rate", "body": "After the donation, the requester confirms it. Then you can each rate the other from 1 to 5 stars, which builds trust."},
                {"title": "Want to find a donor?", "body": "On the Donors page, search by blood group and district and send a call straight to one person."},
            ],
        },
        "eligibility": {
            "title": "Who can donate", "intro": "These are general guidelines. The blood bank or doctor makes the final decision.",
            "sections": [
                {"title": "Age", "body": "Usually between 18 and 60 years."},
                {"title": "Gap between donations", "body": "Wait at least 120 days (4 months) after your last donation. Once that time has passed, your profile shows “Available again”."},
                {"title": "Feeling well", "body": "You should feel healthy on the day you donate. If you feel unwell or are unsure, ask the doctor at the blood bank."},
                {"title": "Keep in mind", "body": "Nobody should pay or be paid for blood. If someone asks for money, report them."},
            ],
        },
        "about": {
            "title": "About us", "intro": "Rokto Daak is a free, volunteer project for the people of Bangladesh.",
            "sections": [
                {"title": "Why", "body": "In an emergency, people lose precious time posting on Facebook and calling around. We want a call to reach the right people fast."},
                {"title": "Free, always", "body": "There are no fees, no ads and no buying or selling of blood. Donating is voluntary and free."},
                {"title": "How you can help", "body": "Report anything that looks wrong, and tell the people you know about the website."},
            ],
        },
        "privacy": {
            "title": "Privacy", "intro": "In plain words: what we keep and who can see it.",
            "sections": [
                {"title": "What we keep", "body": "Your name, email, blood group, district/area, phone number, an optional photo and short bio, plus your requests, responses and ratings."},
                {"title": "What everyone sees", "body": "Name, photo, blood group, area, number of donations, rating and reviews. Your email and phone number are not shown publicly."},
                {"title": "Who sees your phone", "body": "Only the requester of a call and the donors who accepted that call can see each other's numbers."},
                {"title": "Your control", "body": "You can edit your details in your profile and delete your account in Settings. We don't sell your data to advertisers or anyone else."},
            ],
        },
        "terms": {
            "title": "Terms", "intro": "By using Rokto Daak you agree to these terms.",
            "sections": [
                {"title": "Be truthful", "body": "Give correct information in calls and profiles. Fake requests are not allowed."},
                {"title": "No money", "body": "Asking for or offering money or gifts in exchange for blood is not allowed. Report it if you see it."},
                {"title": "Be respectful", "body": "Don't harass or pester others. Accounts that break the rules may be closed."},
                {"title": "Not medical advice", "body": "This site is not medical advice. The blood bank or a doctor decides who may give or receive blood."},
                {"title": "Responsibility", "body": "We connect people. We can't promise that someone will answer a call or that blood will be found."},
            ],
        },
    },
}

menu = {"bn": "সেটিংস", "en": "Settings"}

for lang in ("bn", "en"):
    path = f"messages/{lang}.json"
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    data["reports"] = reports[lang]
    data["settings"].update(settings[lang])
    data["errors"].update(errors[lang])
    data["app"] = app[lang]
    data["pages"] = pages[lang]
    data["menu"]["settings"] = menu[lang]
    with open(path, "w", encoding="utf-8") as f:
        f.write(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
print("ok")
