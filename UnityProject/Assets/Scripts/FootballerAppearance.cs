using UnityEngine;

namespace PFC27
{
    /// <summary>
    /// Data model for modular player identity. Visual parts will be separate
    /// skinned meshes/materials attached to a shared humanoid rig.
    /// </summary>
    [System.Serializable]
    public sealed class FootballerAppearance
    {
        public string playerName = "Custom Player";
        public int faceId;
        public int hairstyleId;
        public int facialHairId;
        public int eyeStyleId;
        public int eyebrowStyleId;
        public int bodyTypeId;
        public int kitId;
        public int bootId;
        public Color skinColor = new Color(0.72f, 0.48f, 0.34f);
        public Color hairColor = new Color(0.12f, 0.09f, 0.07f);
        public Color eyeColor = new Color(0.12f, 0.09f, 0.06f);
    }
}
