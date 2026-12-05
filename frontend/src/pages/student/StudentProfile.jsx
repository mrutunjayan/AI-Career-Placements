
import { useEffect, useState } from "react";
import api from "../../services/api";
import { Save, LoaderCircle } from "lucide-react";

export default function StudentProfile() {
  const [formData, setFormData] = useState({
    phone: "",
    college: "",
    degree: "",
    branch: "",
    graduationYear: "",
    targetRole: "",
    bio: "",
    skills: "",
  });

  const [user, setUser] = useState({
    name: "",
    email: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load existing profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const response = await api.get("/students/profile");
        const profile = response.data.profile;

        setUser({
          name: profile.user?.name || "",
          email: profile.user?.email || "",
        });

        setFormData({
          phone: profile.phone || "",
          college: profile.college || "",
          degree: profile.degree || "",
          branch: profile.branch || "",
          graduationYear: profile.graduationYear || "",
          targetRole: profile.targetRole || "",
          bio: profile.bio || "",
          skills: (profile.skills || []).join(", "),
        });
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const payload = {
        ...formData,
        skills: formData.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        graduationYear: formData.graduationYear
          ? Number(formData.graduationYear)
          : undefined,
      };

      const response = await api.put(
        "/students/profile",
        payload
      );

      const profile = response.data.profile;

      setFormData((prev) => ({
        ...prev,
        ...profile,
        graduationYear: profile.graduationYear || "",
        skills: (profile.skills || []).join(", "),
      }));

      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <LoaderCircle className="animate-spin text-brand-600" size={32} />
        <span className="ml-3">Loading profile...</span>
      </div>
    );
  }

  const fields = [
    { label: "Full name", name: "name", value: user.name },
    { label: "Email", name: "email", value: user.email },
    { label: "Phone", name: "phone" },
    { label: "College", name: "college" },
    { label: "Degree", name: "degree" },
    { label: "Branch", name: "branch" },
    { label: "Graduation year", name: "graduationYear", type: "number" },
    { label: "Target role", name: "targetRole" },
  ];

  return (
    <div className="page-wrap py-8">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="eyebrow">Student Account</p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
            My Profile
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Keep your education, skills, and career goals updated.
          </p>
        </div>

        <button
          type="submit"
          form="student-profile-form"
          disabled={saving}
          className="btn-primary"
        >
          {saving ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <Save size={18} />
          )}
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </div>

      {message && (
        <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        id="student-profile-form"
        onSubmit={handleSubmit}
        className="surface grid gap-5 p-6 md:grid-cols-2"
      >
        {fields.map((field) => (
          <label key={field.name} className="text-sm font-semibold text-slate-700">
            {field.label}

            <input
              type={field.type || "text"}
              name={field.name}
              value={
                field.value !== undefined
                  ? field.value
                  : formData[field.name]
              }
              onChange={
                field.value !== undefined ? undefined : handleChange
              }
              readOnly={field.value !== undefined}
              className="input mt-2"
              placeholder={`Enter ${field.label.toLowerCase()}`}
            />
          </label>
        ))}

        <label className="text-sm font-semibold text-slate-700 md:col-span-2">
          Skills

          <input
            name="skills"
            value={formData.skills}
            onChange={handleChange}
            className="input mt-2"
            placeholder="JavaScript, React, SQL"
          />
          <span className="mt-1 block text-xs font-normal text-slate-500">
            Separate skills with commas. Resume analysis can add detected skills automatically.
          </span>
        </label>

        <label className="text-sm font-semibold text-slate-700 md:col-span-2">
          About me

          <textarea
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            className="input mt-2 min-h-32"
            placeholder="Write a short professional summary..."
          />
        </label>
      </form>
    </div>
  );
}
