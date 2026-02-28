import Text "mo:core/Text";
import Array "mo:core/Array";
import Time "mo:core/Time";
import List "mo:core/List";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Nat32 "mo:core/Nat32";
import Int32 "mo:core/Int32";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  include MixinStorage();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ==== TYPES AND DATA STRUCTURES ====
  type UserId = Principal;
  type CircleId = Nat32;
  type PostId = Nat32;

  public type UserProfile = {
    displayName : Text;
    bio : Text;
    avatarUrl : ?Storage.ExternalBlob;
    quietMode : Bool;
  };

  module UserProfileInternal {
    public type Id = UserId;
    public type Value = {
      displayName : Text;
      bio : Text;
      avatarUrl : ?Storage.ExternalBlob;
      quietMode : Bool;
      joinedCircles : List.List<CircleId>;
    };
  };

  type MemberId = Principal;

  module Circle {
    public type Id = CircleId;
    public type InternalValue = {
      id : CircleId;
      name : Text;
      description : Text;
      isPrivate : Bool;
      owner : UserId;
      members : List.List<MemberId>;
      createdAt : Time.Time;
    };

    public type View = {
      id : CircleId;
      name : Text;
      description : Text;
      isPrivate : Bool;
      owner : UserId;
      members : [UserId];
      createdAt : Time.Time;
    };

    public func compare(c1 : InternalValue, c2 : InternalValue) : Order.Order {
      let time1 = c1.createdAt;
      let time2 = c2.createdAt;
      let intTime1 = Int32.fromInt(time1);
      let intTime2 = Int32.fromInt(time2);
      switch (Int32.compare(intTime1, intTime2)) {
        case (#equal) { Nat32.compare(c1.id, c2.id) };
        case (order) { order };
      };
    };

    public func mapToView(internalValue : InternalValue) : View {
      {
        id = internalValue.id;
        name = internalValue.name;
        description = internalValue.description;
        isPrivate = internalValue.isPrivate;
        owner = internalValue.owner;
        members = internalValue.members.toArray();
        createdAt = internalValue.createdAt;
      };
    };
  };

  module Post {
    public type Id = PostId;
    public type Value = {
      id : PostId;
      circleId : CircleId;
      author : UserId;
      contentType : { #post; #essay };
      title : ?Text;
      body : Text;
      imageUrl : ?Storage.ExternalBlob;
      readingTimeMinutes : ?Nat32;
      likeCount : Nat;
      createdAt : Time.Time;
    };

    public func compare(post1 : Value, post2 : Value) : Order.Order {
      let time1 = post2.createdAt;
      let time2 = post1.createdAt;
      let intTime1 = Int32.fromInt(time1);
      let intTime2 = Int32.fromInt(time2);
      Int32.compare(intTime1, intTime2);
    };
  };

  let users = Map.empty<UserProfileInternal.Id, UserProfileInternal.Value>();
  let circles = Map.empty<Circle.Id, Circle.InternalValue>();
  let posts = Map.empty<Post.Id, Post.Value>();
  let postLikes = Map.empty<Post.Id, Map.Map<UserId, ()>>();

  var nextCircleId : CircleId = 1;
  var nextPostId : PostId = 1;

  // ==== REQUIRED USER PROFILE FUNCTIONS ====
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };

    switch (users.get(caller)) {
      case (?profile) {
        ?{
          displayName = profile.displayName;
          bio = profile.bio;
          avatarUrl = profile.avatarUrl;
          quietMode = profile.quietMode;
        };
      };
      case (null) { null };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    let existingProfile = users.get(caller);
    let joinedCircles = switch (existingProfile) {
      case (?existing) { existing.joinedCircles };
      case (null) { List.empty<CircleId>() };
    };

    let newProfile : UserProfileInternal.Value = {
      displayName = profile.displayName;
      bio = profile.bio;
      avatarUrl = profile.avatarUrl;
      quietMode = profile.quietMode;
      joinedCircles;
    };
    users.add(caller, newProfile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };

    switch (users.get(user)) {
      case (?profile) {
        ?{
          displayName = profile.displayName;
          bio = profile.bio;
          avatarUrl = profile.avatarUrl;
          quietMode = profile.quietMode;
        };
      };
      case (null) { null };
    };
  };

  // ==== USER PROFILE LOGIC ====
  public shared ({ caller }) func createOrUpdateProfile(displayName : Text, bio : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create or update profiles");
    };

    let existingProfile = users.get(caller);
    let joinedCircles = switch (existingProfile) {
      case (?existing) { existing.joinedCircles };
      case (null) { List.empty<CircleId>() };
    };

    let profile : UserProfileInternal.Value = {
      displayName;
      bio;
      avatarUrl = null;
      quietMode = false;
      joinedCircles;
    };
    users.add(caller, profile);
  };

  public query ({ caller }) func getProfile(user : UserId) : async UserProfile {
    switch (users.get(user)) {
      case (?profile) {
        {
          displayName = profile.displayName;
          bio = profile.bio;
          avatarUrl = profile.avatarUrl;
          quietMode = profile.quietMode;
        };
      };
      case (null) { Runtime.trap("User profile not found") };
    };
  };

  public shared ({ caller }) func toggleQuietMode() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can toggle quiet mode");
    };

    let profile = switch (users.get(caller)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("User profile not found") };
    };

    let newProfile : UserProfileInternal.Value = {
      profile with quietMode = not profile.quietMode
    };
    users.add(caller, newProfile);
    newProfile.quietMode;
  };

  // ==== CIRCLE LOGIC ====
  public shared ({ caller }) func createCircle(name : Text, description : Text, isPrivate : Bool) : async CircleId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create circles");
    };

    let newId = nextCircleId;
    nextCircleId += 1;

    let members = List.empty<UserId>();
    members.add(caller);

    let newCircle : Circle.InternalValue = {
      id = newId;
      name;
      description;
      isPrivate;
      owner = caller;
      members;
      createdAt = Time.now();
    };

    circles.add(newId, newCircle);
    newId;
  };

  public query ({ caller }) func getCircle(circleId : CircleId) : async Circle.View {
    switch (circles.get(circleId)) {
      case (?circle) {
        // Private circles can only be viewed by members or admins
        if (circle.isPrivate) {
          let isMember = circle.members.any(func(member) { member == caller });
          if (not isMember and not AccessControl.isAdmin(accessControlState, caller)) {
            Runtime.trap("Unauthorized: Cannot view private circle");
          };
        };
        Circle.mapToView(circle);
      };
      case (null) { Runtime.trap("Circle not found") };
    };
  };

  public query ({ caller }) func listPublicCircles() : async [Circle.View] {
    let publicCircles = List.empty<Circle.View>();

    circles.entries().forEach(
      func((_, circle)) {
        if (not circle.isPrivate) {
          publicCircles.add(Circle.mapToView(circle));
        };
      }
    );

    publicCircles.toArray();
  };

  public shared ({ caller }) func joinCircle(circleId : CircleId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can join circles");
    };

    switch (circles.get(circleId)) {
      case (null) { Runtime.trap("Circle not found") };
      case (?circle) {
        // Check if already a member
        let isMember = circle.members.any(func(member) { member == caller });
        if (isMember) {
          Runtime.trap("Already a member of this circle");
        };

        let newMembers = circle.members.clone();
        newMembers.add(caller);
        circles.add(circleId, { circle with members = newMembers });
      };
    };
  };

  public shared ({ caller }) func leaveCircle(circleId : CircleId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can leave circles");
    };

    switch (circles.get(circleId)) {
      case (null) { Runtime.trap("Circle not found") };
      case (?circle) {
        // Owner cannot leave their own circle
        if (caller == circle.owner) {
          Runtime.trap("Circle owner cannot leave. Delete the circle instead.");
        };

        let newMembers = List.empty<UserId>();
        circle.members.forEach(
          func(member) {
            if (member != caller) {
              newMembers.add(member);
            };
          }
        );
        circles.add(circleId, { circle with members = newMembers });
      };
    };
  };

  public shared ({ caller }) func deleteCircle(circleId : CircleId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete circles");
    };

    switch (circles.get(circleId)) {
      case (null) { Runtime.trap("Circle not found") };
      case (?circle) {
        if (caller != circle.owner) {
          Runtime.trap("Unauthorized: Only the owner can delete the circle");
        };
        circles.remove(circleId);
      };
    };
  };

  // ==== POST LOGIC ====
  public shared ({ caller }) func createPost(
    circleId : CircleId,
    contentType : { #post; #essay },
    title : ?Text,
    body : Text,
    imageUrl : ?Storage.ExternalBlob,
    readingTimeMinutes : ?Nat32,
  ) : async PostId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };

    switch (circles.get(circleId)) {
      case (null) { Runtime.trap("Circle not found") };
      case (?circle) {
        let isMember = circle.members.any(func(member) { member == caller });
        if (not isMember) { Runtime.trap("Unauthorized: Must be a circle member to post") };
      };
    };

    let postId = nextPostId;
    nextPostId += 1;

    let newPost : Post.Value = {
      id = postId;
      circleId;
      author = caller;
      contentType;
      title;
      body;
      imageUrl;
      readingTimeMinutes;
      likeCount = 0;
      createdAt = Time.now();
    };

    posts.add(postId, newPost);
    postId;
  };

  public query ({ caller }) func getPost(postId : PostId) : async Post.Value {
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        // Check if the post's circle is private
        switch (circles.get(post.circleId)) {
          case (?circle) {
            if (circle.isPrivate) {
              let isMember = circle.members.any(func(member) { member == caller });
              if (not isMember and not AccessControl.isAdmin(accessControlState, caller)) {
                Runtime.trap("Unauthorized: Cannot view posts from private circles");
              };
            };
          };
          case (null) { /* Circle deleted, allow viewing post */ };
        };
        post;
      };
    };
  };

  public query ({ caller }) func listPostsByCircle(circleId : CircleId) : async [Post.Value] {
    // Check circle access
    switch (circles.get(circleId)) {
      case (?circle) {
        if (circle.isPrivate) {
          let isMember = circle.members.any(func(member) { member == caller });
          if (not isMember and not AccessControl.isAdmin(accessControlState, caller)) {
            Runtime.trap("Unauthorized: Cannot view posts from private circles");
          };
        };
      };
      case (null) { Runtime.trap("Circle not found") };
    };

    let circlePosts = List.empty<Post.Value>();

    posts.entries().forEach(
      func((_, post)) {
        if (post.circleId == circleId) {
          circlePosts.add(post);
        };
      }
    );

    circlePosts.toArray();
  };

  public query ({ caller }) func getUserFeed() : async [Post.Value] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their feed");
    };

    let feedPosts = List.empty<Post.Value>();

    // Get user's joined circles
    let userProfile = switch (users.get(caller)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("User profile not found") };
    };

    posts.entries().forEach(
      func((_, post)) {
        // Check if post is from a circle the user is a member of
        switch (circles.get(post.circleId)) {
          case (?circle) {
            let isMember = circle.members.any(func(member) { member == caller });
            if (isMember) {
              feedPosts.add(post);
            };
          };
          case (null) { /* Circle deleted, skip */ };
        };
      }
    );

    feedPosts.toArray().sort();
  };

  // ==== LIKE LOGIC ====
  public shared ({ caller }) func likePost(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like posts");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        // Verify access to the post's circle
        switch (circles.get(post.circleId)) {
          case (?circle) {
            if (circle.isPrivate) {
              let isMember = circle.members.any(func(member) { member == caller });
              if (not isMember) {
                Runtime.trap("Unauthorized: Cannot like posts from circles you're not a member of");
              };
            };
          };
          case (null) { /* Circle deleted, allow liking */ };
        };

        let likesForPost = switch (postLikes.get(postId)) {
          case (null) {
            let newLikesMap = Map.empty<UserId, ()>();
            postLikes.add(postId, newLikesMap);
            newLikesMap;
          };
          case (?likesMap) { likesMap };
        };

        // Check if already liked
        switch (likesForPost.get(caller)) {
          case (null) {
            likesForPost.add(caller, ());
            posts.add(postId, { post with likeCount = post.likeCount + 1 });
          };
          case (?_) { Runtime.trap("Already liked") };
        };
      };
    };
  };

  public shared ({ caller }) func unlikePost(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unlike posts");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        switch (postLikes.get(postId)) {
          case (null) { Runtime.trap("No likes for this post") };
          case (?likesMap) {
            switch (likesMap.get(caller)) {
              case (null) { Runtime.trap("Not liked yet") };
              case (?_) {
                likesMap.remove(caller);
                let newLikeCount = if (post.likeCount > 0) { post.likeCount - 1 } else { 0 };
                posts.add(postId, { post with likeCount = newLikeCount });
              };
            };
          };
        };
      };
    };
  };
};
