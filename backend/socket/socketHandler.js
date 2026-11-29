const setupSocket = (io) => {
  io.on('connection', (socket) => {
    socket.on('joinMatch', (matchId) => {
      if (matchId) socket.join(`match:${matchId}`);
    });

    socket.on('leaveMatch', (matchId) => {
      if (matchId) socket.leave(`match:${matchId}`);
    });

    socket.on('joinTournament', (tournamentId) => {
      if (tournamentId) socket.join(`tournament:${tournamentId}`);
    });

    socket.on('leaveTournament', (tournamentId) => {
      if (tournamentId) socket.leave(`tournament:${tournamentId}`);
    });
  });
};

module.exports = setupSocket;
