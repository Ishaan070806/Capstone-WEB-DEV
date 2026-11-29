require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Tournament = require('./models/Tournament');
const Team = require('./models/Team');
const Match = require('./models/Match');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Promise.all([
      Match.deleteMany({}),
      Team.deleteMany({}),
      Tournament.deleteMany({}),
      User.deleteMany({}),
    ]);

    const [admin, organiser, scorer, viewer] = await User.create([
      { name: 'Admin User', email: 'admin@livescore.com', password: 'Password123', role: 'admin' },
      { name: 'Riya Organiser', email: 'organiser@livescore.com', password: 'Password123', role: 'organiser' },
      { name: 'Kabir Scorer', email: 'scorer@livescore.com', password: 'Password123', role: 'scorer' },
      { name: 'Ananya Viewer', email: 'viewer@livescore.com', password: 'Password123', role: 'viewer' },
    ]);

    const cricketTourney = await Tournament.create({
      name: 'Campus Premier Cricket League 2026',
      sport: 'cricket',
      location: 'Main University Ground',
      startDate: new Date('2026-11-25'),
      endDate: new Date('2026-12-10'),
      status: 'approved',
      organiser: organiser._id,
      approvedBy: admin._id,
    });

    const kabaddiTourney = await Tournament.create({
      name: 'Inter-Hostel Kabaddi Bash',
      sport: 'kabaddi',
      location: 'Indoor Sports Complex',
      startDate: new Date('2026-11-28'),
      endDate: new Date('2026-12-05'),
      status: 'approved',
      organiser: organiser._id,
      approvedBy: admin._id,
    });

    const [cse, ece, mech, civil] = await Team.create([
      { name: 'CSE Strikers', shortCode: 'CSES', captainName: 'Aarav Sharma', tournament: cricketTourney._id, createdBy: organiser._id },
      { name: 'ECE Falcons', shortCode: 'ECEF', captainName: 'Rohan Verma', tournament: cricketTourney._id, createdBy: organiser._id },
      { name: 'Mech Titans', shortCode: 'MECH', captainName: 'Vikram Singh', tournament: cricketTourney._id, createdBy: organiser._id },
      { name: 'Civil Royals', shortCode: 'CIVR', captainName: 'Karan Patel', tournament: cricketTourney._id, createdBy: organiser._id },
    ]);

    const [k1, k2] = await Team.create([
      { name: 'Hostel A Raiders', shortCode: 'HARA', captainName: 'Deepak Kumar', tournament: kabaddiTourney._id, createdBy: organiser._id },
      { name: 'Hostel B Defenders', shortCode: 'HBDF', captainName: 'Suresh Yadav', tournament: kabaddiTourney._id, createdBy: organiser._id },
    ]);

    await Match.create([
      {
        tournament: cricketTourney._id,
        teamA: cse._id,
        teamB: ece._id,
        scorer: scorer._id,
        scheduledAt: new Date('2026-11-28T10:00:00Z'),
        venue: 'Pitch 1',
        status: 'completed',
        scoreA: 164,
        scoreB: 149,
        detailA: '164/5 (20.0 ov)',
        detailB: '149/8 (20.0 ov)',
        winner: cse._id,
        isDraw: false,
        resultSummary: 'CSE Strikers won by 15 runs',
        lastUpdatedBy: scorer._id,
      },
      {
        tournament: cricketTourney._id,
        teamA: mech._id,
        teamB: civil._id,
        scorer: scorer._id,
        scheduledAt: new Date('2026-11-28T14:30:00Z'),
        venue: 'Pitch 1',
        status: 'completed',
        scoreA: 138,
        scoreB: 141,
        detailA: '138/9 (20.0 ov)',
        detailB: '141/4 (18.3 ov)',
        winner: civil._id,
        isDraw: false,
        resultSummary: 'Civil Royals won by 6 wickets',
        lastUpdatedBy: scorer._id,
      },
      {
        tournament: cricketTourney._id,
        teamA: cse._id,
        teamB: civil._id,
        scorer: scorer._id,
        scheduledAt: new Date(),
        venue: 'Main Pitch',
        status: 'live',
        scoreA: 112,
        scoreB: 84,
        detailA: '112/3 (14.2 ov)',
        detailB: 'Yet to bat / Chasing',
        resultSummary: '2nd Innings in progress',
        lastUpdatedBy: scorer._id,
      },
      {
        tournament: cricketTourney._id,
        teamA: ece._id,
        teamB: mech._id,
        scorer: scorer._id,
        scheduledAt: new Date(Date.now() + 86400000),
        venue: 'Pitch 2',
        status: 'upcoming',
        scoreA: 0,
        scoreB: 0,
      },
      {
        tournament: kabaddiTourney._id,
        teamA: k1._id,
        teamB: k2._id,
        scorer: scorer._id,
        scheduledAt: new Date(),
        venue: 'Mat 1',
        status: 'live',
        scoreA: 24,
        scoreB: 21,
        detailA: 'Half-time + 4 min',
        detailB: '2 Super Tackles',
        resultSummary: 'Raiders lead by 3 pts',
        lastUpdatedBy: scorer._id,
      },
    ]);

    console.log('Database seeded successfully!');
    console.log('Demo Accounts (Password for all: Password123):');
    console.log('  Admin:     admin@livescore.com');
    console.log('  Organiser: organiser@livescore.com');
    console.log('  Scorer:    scorer@livescore.com');
    console.log('  Viewer:    viewer@livescore.com');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
