using UnityEngine;

namespace PFC27
{
    public sealed class MatchController : MonoBehaviour
    {
        [SerializeField] private float matchDurationSeconds = 240f;
        public float ElapsedSeconds { get; private set; }
        public bool IsRunning { get; private set; }
        public int HomeScore { get; private set; }
        public int AwayScore { get; private set; }

        private void Start()
        {
            StartMatch();
        }

        public void StartMatch()
        {
            ElapsedSeconds = 0f;
            HomeScore = 0;
            AwayScore = 0;
            IsRunning = true;
        }

        public void AddGoal(bool homeTeam)
        {
            if (homeTeam) HomeScore++;
            else AwayScore++;
        }

        private void Update()
        {
            if (!IsRunning) return;
            ElapsedSeconds += Time.deltaTime;
            if (ElapsedSeconds >= matchDurationSeconds)
                IsRunning = false;
        }
    }
}
