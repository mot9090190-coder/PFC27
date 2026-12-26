using UnityEngine;

namespace PFC27
{
    /// <summary>Scene entry point for the Unity edition.</summary>
    public sealed class PFCGameBootstrap : MonoBehaviour
    {
        [SerializeField] private bool forceLandscape = true;
        [SerializeField] private Camera mainCamera;

        private void Awake()
        {
            if (forceLandscape)
                Screen.orientation = ScreenOrientation.LandscapeLeft;

            Application.targetFrameRate = 60;
            QualitySettings.vSyncCount = 0;

            if (mainCamera == null)
                mainCamera = Camera.main;

            if (mainCamera != null)
                mainCamera.backgroundColor = new Color(0.035f, 0.075f, 0.065f);
        }
    }
}
