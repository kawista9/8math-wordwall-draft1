export const animals = [
 ['Fox','🦊'],['Owl','🦉'],['Turtle','🐢'],['Rabbit','🐰'],['Bear','🐻'],
 ['Raccoon','🦝'],['Frog','🐸'],['Panda','🐼'],['Lion','🦁'],['Penguin','🐧'],
 ['Koala','🐨'],['Otter','🦦'],['Tiger','🐯'],['Elephant','🐘'],['Squirrel','🐿️']
];
export const games = ['Object Match','Math Symbol Match','Number & Expression Match','Memory Matrix','PiDoku'];
export const stops = [
 ['The Briefing','Escape room introduction',0],
 ['The Nugget','The takeaway to remember',3],
 ['Slide Types','Types of slides and their components',1],
 ['Interactive Clue','Build the interactive clue slide',4],
 ['Build the Question','Create the question and answer slide',2],
 ['The Answer Drop','Build the Google Forms answer drop',3],
 ['Misconceptions','Troubleshoot common misconceptions',4],
 ['The Celebration','See the classroom celebration',0]
];
export const prizes = [
 ['Escape room tutorial MP4',7],['Ready-made template',4],['3 months of Digital Math Learning Wall',3]
];
export const videoFile = index => './media/' + String(index + 1).padStart(2,'0') + '.mp4?v=stations-8-75pct';
