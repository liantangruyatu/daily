package com.example._2313040137.entity;

public class User2313040137 {
    private Long id;
    private String name;
    private Long profileId;
    private Profile2313040137 profile; // one-to-one

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Long getProfileId() { return profileId; }
    public void setProfileId(Long profileId) { this.profileId = profileId; }
    public Profile2313040137 getProfile() { return profile; }
    public void setProfile(Profile2313040137 profile) { this.profile = profile; }
}
