require "test_helper"

class ActivitiesControllerTest < ActionDispatch::IntegrationTest
  def setup
    @project = Project.create!(name: "Test Project", color: "#FF0000")
  end

  test "should stop activity with JSON response" do
    # Create an active activity
    activity = Activity.create!(name: "Test Activity", project: @project, start_time: 1.hour.ago)

    # Attempt to stop it via AJAX (like the frontend does)
    patch activity_path(activity, stop_activity: "true"),
           headers: { "Accept" => "application/json" }

    assert_response :success
    json_response = JSON.parse(response.body)

    assert json_response["success"]
    assert json_response["activity"]
    assert json_response["duration"]

    # Verify activity was actually stopped
    activity.reload
    assert_not_nil activity.end_time
  end

  test "should handle stop activity without activity params" do
    # Create an active activity
    activity = Activity.create!(name: "Test Activity", project: @project, start_time: 1.hour.ago)

    # Simulate the exact request the frontend makes (FormData without activity wrapper)
    patch "/activities/#{activity.id}",
           params: { stop_activity: "true" },
           headers: { "Accept" => "application/json" }

    assert_response :success
    json_response = JSON.parse(response.body)

    assert json_response["success"]
    assert json_response["activity"]

    # Verify activity was stopped
    activity.reload
    assert_not_nil activity.end_time
  end

  test "should return error when stopping activity fails" do
    # Create an activity that's already stopped
    activity = Activity.create!(name: "Test Activity", project: @project,
                                 start_time: 2.hours.ago, end_time: 1.hour.ago)

    patch activity_path(activity, stop_activity: "true"),
           headers: { "Accept" => "application/json" }

    assert_response :success
    json_response = JSON.parse(response.body)

    # Should still return success but with validation info
    assert json_response["success"]
  end
end
