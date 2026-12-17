// Conversation practice: short everyday back-and-forth scenes, in the spirit of Skit Spanish.
// The app voices the other person; the learner says their own lines out loud, and each line is
// checked word by word like a sentence. A "me" line with a list means: say any one of these.
//
//   You play Ana in every scene.
//   { id, emoji, title, scene, them: "who the app plays",
//     lines: [["them", "What the other person says."], ["me", "What you say."], ["me", ["Option one.", "Option two."]]] }

export const CONVERSATIONS = [
  {
    id: "restaurant", emoji: "🍽️", title: "At a restaurant", them: "Server",
    scene: "You sit down at a small family restaurant. The server comes to your table.",
    lines: [
      ["them", "Hi, welcome! Can I get you something to drink?"],
      ["me", ["Water, please.", "Can I have an iced tea, please?"]],
      ["them", "Sure. Are you ready to order, or do you need a minute?"],
      ["me", "I need a minute, please."],
      ["them", "No problem. I'll be right back."],
      ["them", "Okay, what can I get for you?"],
      ["me", ["I'd like the chicken sandwich, please.", "Can I have the soup and a salad?"]],
      ["them", "Would you like fries or a side salad with that?"],
      ["me", ["Fries, please.", "A side salad, please."]],
      ["them", "Great. Anything else?"],
      ["me", "No, that's all. Thank you."],
      ["them", "How was everything?"],
      ["me", "It was very good. Can I have the check, please?"],
      ["them", "Here you go. You can pay up front when you're ready."],
      ["me", "Thank you. Have a nice day."],
    ],
  },
  {
    id: "grocery", emoji: "🛒", title: "At the grocery store", them: "Store worker",
    scene: "You can't find something at the grocery store, so you ask a worker for help.",
    lines: [
      ["me", "Excuse me, where can I find the rice?"],
      ["them", "Rice is in aisle seven, next to the pasta."],
      ["me", "Thank you. Do you have brown rice too?"],
      ["them", "Yes, it's on the bottom shelf. Anything else?"],
      ["me", ["Where is the milk?", "Where are the eggs?"]],
      ["them", "That's in the back of the store, by the cheese."],
      ["me", "Great, thanks for your help."],
      ["them", "Did you find everything okay?"],
      ["me", "Yes, I did. Thank you."],
      ["them", "Paper or plastic?"],
      ["me", ["Paper, please.", "I brought my own bag."]],
      ["them", "Your total is twenty-three fifty. Card or cash?"],
      ["me", ["Card, please.", "I'll pay with cash."]],
      ["them", "Here's your receipt. Have a good one!"],
      ["me", "You too. Bye!"],
    ],
  },
  {
    id: "church", emoji: "⛪", title: "After Mass at church", them: "Greeter",
    scene: "Mass just ended. A friendly greeter says hello to you at the church door.",
    lines: [
      ["them", "Good morning! I don't think we've met. I'm Maria."],
      ["me", "Good morning, Maria. My name is Ana. Nice to meet you."],
      ["them", "Nice to meet you too! Is this your first time here?"],
      ["me", ["Yes, it's my first time.", "No, I came last Sunday too."]],
      ["them", "Welcome! We have coffee and donuts in the hall after Mass."],
      ["me", "That sounds nice. Where is the hall?"],
      ["them", "It's down the stairs, on the left."],
      ["me", "What time is Mass on Saturday?"],
      ["them", "There's a vigil Mass at five o'clock on Saturday."],
      ["me", "Is there a Mass in Spanish?"],
      ["them", "Yes, at twelve thirty on Sunday."],
      ["me", "Thank you. How can I join the parish?"],
      ["them", "There are forms in the office. I can show you."],
      ["me", "Thank you so much. God bless you."],
    ],
  },
  {
    id: "coffee", emoji: "☕", title: "At a coffee shop", them: "Barista",
    scene: "You walk up to the counter at a busy coffee shop.",
    lines: [
      ["them", "Hi there! What can I get started for you?"],
      ["me", ["Can I get a small coffee, please?", "I'd like a hot chocolate, please."]],
      ["them", "Sure. For here or to go?"],
      ["me", ["For here, please.", "To go, please."]],
      ["them", "Do you want any milk or sugar?"],
      ["me", ["A little milk, please.", "No, thank you."]],
      ["them", "Can I get a name for the order?"],
      ["me", "My name is Ana."],
      ["them", "That'll be four twenty-five."],
      ["me", "Here you go. Do you have Wi-Fi?"],
      ["them", "Yes, the password is on the board."],
      ["me", "Thanks so much."],
    ],
  },
  {
    id: "doctor", emoji: "🩺", title: "At the doctor's office", them: "Receptionist",
    scene: "You arrive for an appointment and check in at the front desk.",
    lines: [
      ["them", "Good afternoon. How can I help you?"],
      ["me", "Hi. I have an appointment at two o'clock."],
      ["them", "What's your name and date of birth?"],
      ["me", "My name is Ana Lopez. Here is my ID."],
      ["them", "Thank you. Do you have your insurance card?"],
      ["me", "Yes, here it is."],
      ["them", "Please fill out this form and have a seat."],
      ["me", "Can you help me with this question? I don't understand it."],
      ["them", "Of course. It asks if you take any medicine every day."],
      ["me", ["No, I don't.", "Yes, I take one pill in the morning."]],
      ["them", "Okay. The doctor will call you soon."],
      ["me", "Thank you very much."],
    ],
  },
  {
    id: "directions", emoji: "🚌", title: "Asking for directions", them: "Stranger",
    scene: "You're downtown and you can't find the library. You ask someone on the street.",
    lines: [
      ["me", "Excuse me, can you help me? I'm a little lost."],
      ["them", "Sure. Where are you trying to go?"],
      ["me", "I'm looking for the public library."],
      ["them", "Go straight two blocks, then turn right on Main Street."],
      ["me", "Two blocks, then right on Main Street?"],
      ["them", "That's right. It's the big brick building across from the bank."],
      ["me", "Is it far to walk?"],
      ["them", "No, about five minutes. Or you can take the number nine bus."],
      ["me", "Where is the bus stop?"],
      ["them", "It's right there, by the corner."],
      ["me", "Thank you so much for your help."],
      ["them", "You're welcome. Have a good day!"],
    ],
  },
  {
    id: "phone", emoji: "📞", title: "Making an appointment by phone", them: "Office",
    scene: "You call the dentist's office to make an appointment.",
    lines: [
      ["them", "Good morning, Bright Smile Dental. How can I help you?"],
      ["me", "Hi, I'd like to make an appointment for a cleaning."],
      ["them", "Sure. Are you a new patient?"],
      ["me", ["Yes, I'm a new patient.", "No, I came here last year."]],
      ["them", "What day works best for you?"],
      ["me", ["Tuesday morning is best for me.", "Is Friday afternoon open?"]],
      ["them", "We have an opening at ten thirty. Does that work?"],
      ["me", "Yes, that works. Thank you."],
      ["them", "Can I have a phone number in case we need to reach you?"],
      ["me", "Sure, you can call my cell phone."],
      ["them", "Great. Please come ten minutes early."],
      ["me", "Okay, I will. Can you say the time again, please?"],
      ["them", "Ten thirty. See you then!"],
      ["me", "Thank you. Goodbye."],
    ],
  },
  {
    id: "neighbor", emoji: "🏡", title: "Meeting a neighbor", them: "Neighbor",
    scene: "A neighbor waves at you while you're getting the mail.",
    lines: [
      ["them", "Hi! Are you new in the neighborhood?"],
      ["me", "Yes, we moved in last week."],
      ["them", "Welcome! I'm Tom. I live in the yellow house."],
      ["me", "Nice to meet you, Tom. I'm Ana."],
      ["them", "Where are you from?"],
      ["me", ["I'm from Mexico.", "I'm from Brazil.", "I'm from Ukraine."]],
      ["them", "That's great. How do you like it here so far?"],
      ["me", "I like it a lot. It's very quiet."],
      ["them", "If you ever need anything, just knock on my door."],
      ["me", "Thank you, that's very kind. What day is trash day?"],
      ["them", "Trash goes out on Thursday night."],
      ["me", "Thanks for telling me. See you around!"],
    ],
  },
  {
    id: "pharmacy", emoji: "💊", title: "At the pharmacy", them: "Pharmacist",
    scene: "You pick up medicine at the pharmacy counter.",
    lines: [
      ["me", "Hi, I'm here to pick up a prescription."],
      ["them", "Sure. What's the last name?"],
      ["me", "It's Lopez. Ana Lopez."],
      ["them", "Can I see your ID, please?"],
      ["me", "Sure, here it is."],
      ["them", "Got it. Do you have any questions about this medicine?"],
      ["me", "Yes. Do I take it with food?"],
      ["them", "Yes, take one with breakfast and one with dinner."],
      ["me", "One with breakfast and one with dinner. Okay."],
      ["them", "Your total is ten dollars."],
      ["me", "Thank you for your help."],
    ],
  },
];

export const conversationById = Object.fromEntries(CONVERSATIONS.map((c) => [c.id, c]));

/** The words of a "me" line, or each option when the learner can say any one of several. */
export const options = (line) => (Array.isArray(line[1]) ? line[1] : [line[1]]);

/**
 * Round 2 hides about half the words of the learner's lines (never the first word, and always
 * the same words for the same line), so the help fades like in Skit Spanish.
 * Returns the text with hidden words as "____".
 */
export function halfHidden(text) {
  const parts = text.split(/(\s+)/);
  let w = 0;
  return parts.map((p) => {
    if (/^\s+$/.test(p) || !p) return p;
    const i = w++;
    if (i === 0 || i % 2 === 0) return p;
    const m = p.match(/^([\w'’-]+)(.*)$/);
    return m ? `${"_".repeat(Math.max(3, Math.min(6, m[1].length)))}${m[2]}` : p;
  }).join("");
}
