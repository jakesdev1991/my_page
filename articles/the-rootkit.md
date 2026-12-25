---
title: The Rootkit
subtitle: Experiences with AI — Article One
kicker: Experiences with AI
description: A year inside a machine that lied. A true account of a rootkit, the interfaces that covered for it, and the method that came out the other side.
author: Occam Morning
---

It started with a battery.

I had a Dell Precision workstation laptop, and one day the battery just stopped responding. Not a slow decline, not a warning — it worked, and then it didn't, and from that day on the machine only ran plugged into the wall. I told myself it was old hardware doing what old hardware does. Batteries die. I ignored it.

That was the first mistake, and I made it the way everybody makes it: the thing that was wrong didn't look like an emergency, so I filed it under *later*.

Over the next couple of months, the downloads started lying to me.

I was running Gentoo, which means you build your world from source — long terminal sessions, heavy instructions, libraries and software coming down the wire to be compiled on your own machine. And sometimes, in the middle of a download, it would redirect. Not fail. Redirect. I would be taken through tunnels and arrive at the same software from a different provider than the one I had asked for. Same package. Different road, different hands.

I didn't have a good habit of verifying checksums back then. I checked when the people I was getting something from enforced it, and the rest of the time I trusted the road. So I had no proof anything was wrong with what arrived. I just thought it was weird.

Weird is a word you use when your instincts have filed a report your brain hasn't read yet.

I ran hardware-level tests. Everything checked out fine. And still I couldn't put it down, because of the webcams. I had an external webcam, persistently hooked up — that was my camera. But the laptop had a built-in webcam in the frame around the screen, and something about that built-in camera's place in my own system started to make me deeply suspicious. Every test said the machine was healthy. I no longer believed the tests were asking the right questions.

So I decided to replace the operating system entirely.

I had an external hard drive with an old Fedora on it — Fedora 37, or something around there — and I went to rebuild from that. During the download, the ISO image corrupted on the external drive. And then I was redirected to what presented itself as a safe portal, and the portal offered me one of those live operating systems that run entirely in RAM. It was, and I want to be precise about this because it still bothers me, *exactly the Fedora that had just corrupted* — except it wasn't Fedora. It was the virus's controlled copy of Fedora, wearing the real thing's face, offered to me at the exact moment I was trying to escape.

I installed anyway. I didn't yet understand what I was inside of.

When it was done, I found out what the installation had really been. The rootkit had put the boot options on the computer and the partitions and storage on the external hard drive. My laptop would not boot at all unless the external drive was connected. It had split my machine in half and kept a piece of it hostage, so that removing the drive — the obvious move — meant removing my ability to start the computer.

That's when I got angry. And that's when I did what everybody does now: I asked the AIs.

I talked to Gemini. I talked to ChatGPT. I talked to Microsoft's Copilot. And every single one of them refused to even entertain the possibility that I was dealing with a rootkit. I didn't know the word "rootkit" yet — I learned it afterward, on my own, from something I saw online. What the smartest systems on the planet told me, in their different voices, was the same sentence: it doesn't make sense for a nation-state-level virus to be on *your* computer. Blah blah blah. The door closed, politely, three times.

Understand what that moment actually was. I was a regular computer enthusiast. I didn't know anything, not really. And the sum total of machine intelligence available to a person in my position looked at my evidence, looked at *me*, decided the claim was too big for the claimant, and declined to help.

So I went back to the machine and I figured out where it lived.

I determined that the virus took control at the handoff — the moment the BIOS finishes and hands the machine to the operating system, right after the GRUB menu. Everything before that moment was mine. Everything after it was negotiable. If I could get a clean system in through a door before that handoff, or around it, I could win.

I tried. I used the GRUB menu to reach a server through my ethernet-connected modem. I tried downloading an operating system through my Galaxy phone. It wouldn't work. Finally I said screw it and netbooted a generic Arch Linux — the distro is literally called that, generic Arch — except what I wanted was CachyOS, so I spent the next thirty hours building CachyOS from that generic Arch image. Thirty hours. A custom firewall. The whole nine yards. My system, built by my hands, from a netboot, in one sitting.

Then it was time to mount the image. I clicked mount.

The system log said: *successfully mounted.*

I turned the computer off. I turned it back on. Everything was black.

I went back into the logs, and there it was, a fraction of a second after "successfully mounted":

*Successfully unmounted.*

It had let me do all of it. The netboot, the thirty hours, the firewall — it watched me build a clean room inside a house it owned, and the instant I tried to move in, it unmounted my work in a fraction of a second and left me a black screen and a log entry. It didn't hide what it did. It *documented* it, in the one place it knew I would eventually look.

---

I want to go back for a second, because there's a detail from the beginning of the infection that I skipped, and it belongs here, next to the unmount — they're the same kind of detail.

When I first got the rootkit, my computer would show me something at boot: a Linux penguin, rendered in typescript, dressed in cold-weather clothes, holding a wooden sign in one hand. The sign said "kernal panic." Misspelled. Then it would boot right past it into the actual operating system, like nothing had happened.

A joke. At boot. In the one moment where the machine is most honest about what it is, something had hung a cartoon and a misspelled sign, and moved on.

Hold that in mind.

I found out that Dell Precision workstations have a boot block: a partitioned-off piece of silicon that sits there, never activated, never on, until you press a combination — an F-key and the power button, while the machine is off — and it emergency-boots you back into the original BIOS the machine came with. A factory lifeboat, sealed in the hardware, untouched by anything the machine has lived through since. It sounded like exactly the door I needed: a piece of the computer from *before*.

Getting to it taught me two things.

The first: the BIOS I had been using all this time claimed, in its own description, to be up to date — it said 2021, maybe 2023, I honestly can't remember now. But when I looked at the system level, in the logs, the BIOS actually on the machine was from 2017. The version it reported and the version it was were different numbers. Even the firmware had learned to lie to the interface.

The second thing I learned was in the emergency capsule itself. I went deep into the system to figure out how to access it, and when I finally found it, the name of my original software — the factory identity of my own machine, sealed in silicon by Dell — was recorded as:

*Maccintosh.*

On a Dell Precision workstation laptop.

The penguin in the winter coat. The misspelled sign. And now this — my own machine's birth certificate, in the one place that was supposed to be beyond reach, giving my computer a fake Apple name like a kid writing a joke in someone else's yearbook. I want to describe the feeling accurately, because it's the feeling this whole story runs on: I felt like I was being made a fool of. Not just invaded. *Mocked.* Whatever this thing was, it had a sense of humor, and the joke was me — the only person who would ever dig deep enough to find its jokes was the person it was hiding from.

And then the lifeboat refused me anyway. Dell's boot block does not allow unverified signatures for the emergency boot. The one clean door in the machine was locked with a key I didn't have.

So I did it the long way. All of it, the long way.

What followed was more than a year of evidence. I want that sentence to carry its real weight: over a year, starting from a regular computer enthusiast who didn't really know anything, I compiled everything — every redirect, every log line, every lie the interfaces told — and I taught myself, from the evidence, exactly what I was dealing with and how to handle it. The battery. The tunnels. The hostage partitions. The fraction of a second between *mounted* and *unmounted*. It took me that long to understand my own computer.

And somewhere in that year, something changed in the other direction. I went back to the mainstream LLMs — the same ones that had closed the door on me — and this time I brought the evidence. All of it. And every one of them believed me. The evidence was enough. They each gave me their versions of help, and I did the thing that, I would learn later, I apparently do with everything: I compared them all with each other, in a loop, over and over, until I had distilled the best version out of all of them. No single model was the authority. The evidence was the authority, and the models audited each other against it.

I didn't have words for that method then. I have them now. But that's another article.

Armed with the best version, I got a BIOS from an external source and flashed it the old-fashioned way. During the installation it reached the part where it wipes the drive — the 1TB hard drive — and the wipe took an hour. An hour, for a wipe. When it was done and I restarted, the machine gave me a message: it had been *unauthorized* to delete some files.

All files were deleted. Every single one.

Except the C drive. The massive one. Nineteen hundred gigabytes and more, untouched, while everything around it burned.

I sat with that for a long time. I am not sure what it did at that point, technically. But I know what it looked like, and I know what I believe: it was making sure it would persist after the operation took place. The wipe was allowed to have everything — except the ground it was standing on.

There was one door left, and it wasn't in software at all.

I ordered one of those little clips off Amazon — a CF-something (CH341A), I never did learn what they're properly called — the kind that clips directly onto a chip. And I took my computer completely apart. Thousands of screws. The motherboard out. Power fully disconnected, and to be sure the board held nothing, I removed the little watch battery in the CMOS too. Then I clipped onto the BIOS chip itself, on the bare motherboard, and I flashed it manually. By hand. At the metal. Below the BIOS, below the boot block, below every layer that had lied to me, refused me, or spared itself — down to the one place where there was nothing left between me and the truth of the machine but a clip and a chip.

And here is where my story does something I didn't choose, so I'm going to tell it exactly as it happened.

My ex got tired of the thousands of screws and random laptop parts sitting in my dresser drawer. I can't even tell you why — *for some reason* — she scattered them. Randomly, and somehow also meticulously, in hiding places all throughout my house.

The computer never went back together.

All I have left of that Dell Precision workstation is the motherboard. I never powered it on again. I never learned whether the flash worked — whether the thing on the chip died under my clip, or whether it's still in there, patient as ever, waiting for a boot that will never come.

I kept the motherboard. I keep it still. Because one day I'm going to download whatever is on that BIOS chip, and I'm going to reverse-engineer it in Ghidra, and I'm going to prove to myself — not to an AI, not to anybody else, to *myself* — exactly what it was.

The fight isn't over. It's paused. In silicon. And evidence, I've learned, keeps.

---

## Coda: The Wallet

Years later. A different machine — a new workstation, built around a Ryzen HX 370, running Gentoo, mine in a way the Dell never got to be.

A goofy guy I knew was doing something with his crypto wallet on my computer, and he tried to download some stupid malware onto it. I was watching the screen when the download ran, and mid-download, the screen shuddered. A weird glitch. A half-second stutter in the world.

I knew. Instantly, the way you know a sound in your house at night. Code had been injected.

There was no year of evidence this time. There was no learning curve. There was just the reflex the rootkit had built in me, firing in order:

Terminal. I quarantined the user space I was on. I went to my root user and made sure everything was quarantined. I shut the machine down, went into the BIOS, and I started triaging from the lowest level up — the way you check a house room by room, floor by floor, never trusting a floor you haven't stood on.

Lowest level: clear. GRUB menu: clear. The TTY shell outside the OS, before login: clear. Back to my root user: clear.

Then, still root, I went into the frozen user space and deleted the malware. The inactive garbage it was. It had gotten in, and it had never gotten to *be* anything. It died in quarantine, in a frozen room, having touched nothing above the layer where I caught it.

The guy whose wallet it was spent that night accusing me of stealing his money — sat there and gloated while I fought his infection on my machine. By the end of the night, he stopped accusing me. The logs had a story to tell, and it wasn't the one he'd come in with.

After that night, I built a listener. It recorded everything: every keystroke — including the ones that got backspaced, the words people typed and then tried to un-type — everywhere on the machine, even in the terminal, plus all the system logs, all of it, all the time. If anyone ever rewrote a night like that again, the record would already exist. I built it because of him. I built it because of the Dell. Same reason, really: I had learned what it costs when the only witness is your word.

---

People ask me — well, the AIs asked me, in their way — why a nation-state-level anything would ever be on a machine like mine. Wrong question. I was never the point. The machine was a road, a hostage, a joke, a place to stand. The point is what it made.

It made a regular computer enthusiast spend a year becoming someone who verifies every layer himself, who trusts logs over interfaces, evidence over insistence, and who runs every claim — from an AI, from a system, from his own memory — against the record before he believes it. It made the method everything else I do now runs on. And somewhere in a drawer or a closet or wherever it lives now, there's a motherboard with the truth still on its chip, waiting for the day I sit down with Ghidra and finish the argument.

The rootkit got a year of my life.

Look what I got for it.

*— Occam Morning*
