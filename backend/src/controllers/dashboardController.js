const getDashboardData = (req, res) => {
  const data = {
    message: 'Hello from the dashboard API!'
  };
  res.json(data);
};

module.exports = {
  getDashboardData
};