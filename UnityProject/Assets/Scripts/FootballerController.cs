using UnityEngine;

namespace PFC27
{
    [RequireComponent(typeof(CharacterController))]
    public sealed class FootballerController : MonoBehaviour
    {
        [SerializeField] private float moveSpeed = 5.5f;
        [SerializeField] private float rotationSpeed = 12f;
        [SerializeField] private Transform visualRoot;

        private CharacterController controller;
        private Vector3 moveInput;

        private void Awake()
        {
            controller = GetComponent<CharacterController>();
            if (visualRoot == null && transform.childCount > 0)
                visualRoot = transform.GetChild(0);
        }

        public void SetMoveInput(Vector2 input)
        {
            moveInput = new Vector3(input.x, 0f, input.y);
            if (moveInput.sqrMagnitude > 1f)
                moveInput.Normalize();
        }

        private void Update()
        {
            Vector3 velocity = transform.TransformDirection(moveInput) * moveSpeed;
            controller.SimpleMove(velocity);

            Vector3 facing = new Vector3(velocity.x, 0f, velocity.z);
            if (facing.sqrMagnitude > 0.02f && visualRoot != null)
            {
                Quaternion target = Quaternion.LookRotation(facing.normalized, Vector3.up);
                visualRoot.rotation = Quaternion.Slerp(
                    visualRoot.rotation, target, rotationSpeed * Time.deltaTime);
            }
        }
    }
}
