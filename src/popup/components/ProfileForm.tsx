import {
	Briefcase,
	ChevronDown,
	ChevronRight,
	GraduationCap,
	Plus,
	Save,
	Tags,
	Trash2,
	User,
	X,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
	DEFAULT_PROFILE,
	type Education,
	getProfile,
	saveProfile,
	type UserProfile,
	type WorkExperience,
} from "@/lib/storage";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";

export default function ProfileForm() {
	const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
	const [saving, setSaving] = useState(false);
	const [saved, setSaved] = useState(false);
	const [expanded, setExpanded] = useState<Record<string, boolean>>({
		personal: true,
		work: false,
		education: false,
		skills: false,
	});
	const [skillInput, setSkillInput] = useState("");

	useEffect(() => {
		getProfile().then(setProfile);
	}, []);

	const update = <K extends keyof UserProfile>(
		key: K,
		value: UserProfile[K],
	) => {
		setProfile((p) => ({ ...p, [key]: value }));
	};

	const handleSave = async () => {
		setSaving(true);
		await saveProfile(profile);
		setSaving(false);
		setSaved(true);
		setTimeout(() => setSaved(false), 2000);
	};

	const toggle = (section: string) => {
		setExpanded((e) => ({ ...e, [section]: !e[section] }));
	};

	const addWorkExperience = () => {
		const newExp: WorkExperience = {
			id: crypto.randomUUID(),
			company: "",
			title: "",
			startDate: "",
			endDate: "",
			current: false,
			description: "",
		};
		update("workExperience", [...profile.workExperience, newExp]);
	};

	const updateWork = (
		id: string,
		field: keyof WorkExperience,
		value: string | boolean,
	) => {
		update(
			"workExperience",
			profile.workExperience.map((w) =>
				w.id === id ? { ...w, [field]: value } : w,
			),
		);
	};

	const removeWork = (id: string) => {
		update(
			"workExperience",
			profile.workExperience.filter((w) => w.id !== id),
		);
	};

	const addEducation = () => {
		const newEdu: Education = {
			id: crypto.randomUUID(),
			school: "",
			degree: "",
			field: "",
			startDate: "",
			endDate: "",
			gpa: "",
		};
		update("education", [...profile.education, newEdu]);
	};

	const updateEdu = (id: string, field: keyof Education, value: string) => {
		update(
			"education",
			profile.education.map((e) =>
				e.id === id ? { ...e, [field]: value } : e,
			),
		);
	};

	const removeEdu = (id: string) => {
		update(
			"education",
			profile.education.filter((e) => e.id !== id),
		);
	};

	const addSkill = () => {
		const skill = skillInput.trim();
		if (skill && !profile.skills.includes(skill)) {
			update("skills", [...profile.skills, skill]);
			setSkillInput("");
		}
	};

	const removeSkill = (skill: string) => {
		update(
			"skills",
			profile.skills.filter((s) => s !== skill),
		);
	};

	const SectionHeader = ({
		icon: Icon,
		title,
		section,
		count,
	}: {
		icon: React.ElementType;
		title: string;
		section: string;
		count?: number;
	}) => (
		<button
			onClick={() => toggle(section)}
			className="flex items-center gap-2.5 w-full py-2.5 px-1 text-left rounded-md hover:bg-accent/50 transition-colors cursor-pointer"
		>
			{expanded[section] ? (
				<ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
			) : (
				<ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
			)}
			<Icon className="h-4 w-4 text-muted-foreground" />
			<span className="text-sm font-medium">{title}</span>
			{count !== undefined && count > 0 && (
				<span className="ml-auto text-[11px] text-muted-foreground/70 bg-secondary rounded-md px-1.5 py-0.5">{count}</span>
			)}
		</button>
	);

	return (
		<div className="flex flex-col h-full">
			<div className="flex-1 overflow-y-auto px-5 py-4 space-y-1">
				{/* Personal Info */}
				<SectionHeader icon={User} title="Personal Info" section="personal" />
				{expanded.personal && (
				<div className="space-y-2.5 pl-7 pr-1 pb-4 pt-1">
					<div className="grid grid-cols-2 gap-2.5">
							<Input
								placeholder="First name"
								value={profile.firstName}
								onChange={(e) => update("firstName", e.target.value)}
							/>
							<Input
								placeholder="Last name"
								value={profile.lastName}
								onChange={(e) => update("lastName", e.target.value)}
							/>
						</div>
						<Input
							placeholder="Email"
							type="email"
							value={profile.email}
							onChange={(e) => update("email", e.target.value)}
						/>
						<Input
							placeholder="Phone"
							type="tel"
							value={profile.phone}
							onChange={(e) => update("phone", e.target.value)}
						/>
						<Input
							placeholder="Location (e.g. San Francisco, CA)"
							value={profile.location}
							onChange={(e) => update("location", e.target.value)}
						/>
						<Input
							placeholder="LinkedIn URL"
							value={profile.linkedin}
							onChange={(e) => update("linkedin", e.target.value)}
						/>
						<Input
							placeholder="Website / Portfolio"
							value={profile.website}
							onChange={(e) => update("website", e.target.value)}
						/>
						<Textarea
							placeholder="Professional summary..."
							rows={3}
							value={profile.summary}
							onChange={(e) => update("summary", e.target.value)}
						/>
					</div>
				)}

				{/* Work Experience */}
				<SectionHeader
					icon={Briefcase}
					title="Work Experience"
					section="work"
					count={profile.workExperience.length}
				/>
				{expanded.work && (
				<div className="space-y-3 pl-7 pr-1 pb-4 pt-1">
					{profile.workExperience.map((work) => (
						<div
							key={work.id}
							className="space-y-2.5 p-3.5 rounded-xl border border-border bg-card"
						>
							<div className="flex items-start justify-between gap-2">
								<Input
									placeholder="Job title"
									className="flex-1"
										value={work.title}
										onChange={(e) =>
											updateWork(work.id, "title", e.target.value)
										}
									/>
								<Button
									variant="ghost"
									size="icon"
									className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive"
									onClick={() => removeWork(work.id)}
								>
									<Trash2 className="h-4 w-4" />
									</Button>
								</div>
								<Input
									placeholder="Company"
									value={work.company}
									onChange={(e) =>
										updateWork(work.id, "company", e.target.value)
									}
								/>
							<div className="grid grid-cols-2 gap-2.5">
								<Input
									placeholder="Start (MM/YYYY)"
										value={work.startDate}
										onChange={(e) =>
											updateWork(work.id, "startDate", e.target.value)
										}
									/>
									<Input
										placeholder={work.current ? "Present" : "End (MM/YYYY)"}
										value={work.current ? "Present" : work.endDate}
										disabled={work.current}
										onChange={(e) =>
											updateWork(work.id, "endDate", e.target.value)
										}
									/>
								</div>
							<label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
								<input
									type="checkbox"
									checked={work.current}
									onChange={(e) =>
										updateWork(work.id, "current", e.target.checked)
									}
									className="rounded accent-violet"
								/>
									Currently working here
								</label>
								<Textarea
									placeholder="Description..."
									rows={2}
									value={work.description}
									onChange={(e) =>
										updateWork(work.id, "description", e.target.value)
									}
								/>
							</div>
						))}
						<Button
							variant="outline"
							size="sm"
							className="w-full"
							onClick={addWorkExperience}
						>
							<Plus className="h-3.5 w-3.5" /> Add Experience
						</Button>
					</div>
				)}

				{/* Education */}
				<SectionHeader
					icon={GraduationCap}
					title="Education"
					section="education"
					count={profile.education.length}
				/>
				{expanded.education && (
				<div className="space-y-3 pl-7 pr-1 pb-4 pt-1">
					{profile.education.map((edu) => (
						<div
							key={edu.id}
							className="space-y-2.5 p-3.5 rounded-xl border border-border bg-card"
						>
							<div className="flex items-start justify-between gap-2">
								<Input
									placeholder="School"
									className="flex-1"
										value={edu.school}
										onChange={(e) =>
											updateEdu(edu.id, "school", e.target.value)
										}
									/>
								<Button
									variant="ghost"
									size="icon"
									className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive"
									onClick={() => removeEdu(edu.id)}
								>
									<Trash2 className="h-4 w-4" />
									</Button>
								</div>
							<div className="grid grid-cols-2 gap-2.5">
								<Input
									placeholder="Degree"
										value={edu.degree}
										onChange={(e) =>
											updateEdu(edu.id, "degree", e.target.value)
										}
									/>
									<Input
										placeholder="Field of study"
										value={edu.field}
										onChange={(e) => updateEdu(edu.id, "field", e.target.value)}
									/>
								</div>
								<div className="grid grid-cols-3 gap-2.5">
									<Input
										placeholder="Start"
										value={edu.startDate}
										onChange={(e) =>
											updateEdu(edu.id, "startDate", e.target.value)
										}
									/>
									<Input
										placeholder="End"
										value={edu.endDate}
										onChange={(e) =>
											updateEdu(edu.id, "endDate", e.target.value)
										}
									/>
									<Input
										placeholder="GPA"
										value={edu.gpa}
										onChange={(e) => updateEdu(edu.id, "gpa", e.target.value)}
									/>
								</div>
							</div>
						))}
						<Button
							variant="outline"
							size="sm"
							className="w-full"
							onClick={addEducation}
						>
							<Plus className="h-3.5 w-3.5" /> Add Education
						</Button>
					</div>
				)}

				{/* Skills */}
				<SectionHeader
					icon={Tags}
					title="Skills"
					section="skills"
					count={profile.skills.length}
				/>
				{expanded.skills && (
				<div className="space-y-2.5 pl-7 pr-1 pb-4 pt-1">
					<div className="flex gap-2">
							<Input
								placeholder="Add a skill..."
								value={skillInput}
								onChange={(e) => setSkillInput(e.target.value)}
								onKeyDown={(e) => e.key === "Enter" && addSkill()}
							/>
					<Button variant="outline" size="sm" onClick={addSkill} className="shrink-0">
							<Plus className="h-3.5 w-3.5" />
							</Button>
						</div>
						{profile.skills.length > 0 && (
							<div className="flex flex-wrap gap-1.5">
								{profile.skills.map((skill) => (
								<span
									key={skill}
									className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-secondary border border-border/50 text-xs text-secondary-foreground"
								>
										{skill}
										<button
											onClick={() => removeSkill(skill)}
											className="hover:text-destructive transition-colors cursor-pointer"
										>
											<X className="h-3 w-3" />
										</button>
									</span>
								))}
							</div>
						)}
					</div>
				)}
			</div>

			{/* Save button */}
			<div className="shrink-0 px-5 py-3.5 border-t border-border bg-card/30">
				<Button className="w-full" onClick={handleSave} disabled={saving}>
					<Save className="h-4 w-4" />
					{saving ? "Saving..." : saved ? "Saved!" : "Save Profile"}
				</Button>
			</div>
		</div>
	);
}
