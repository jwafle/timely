require "test_helper"

class HomeTimerTest < ActionDispatch::SystemTestCase
  driven_by :selenium, using: :chrome, screen_size: [ 1400, 1400 ]

  def setup
    @project = Project.create!(name: "Test Project", color: "#FF0000")
  end

  test "timer counts up when there is an active activity" do
    # Create an activity that started 10 seconds ago
    activity = Activity.create!(name: "Test Activity", project: @project, start_time: 10.seconds.ago)

    visit root_path

    # Timer should be displayed and counting up
    timer_display = find("[data-timer-target='timerDisplay']")
    assert timer_display.visible?

    # Should show approximately 00:00:10 (allowing for test execution time)
    initial_time = timer_display.text
    assert_match /\d{2}:\d{2}:\d{2}/, initial_time

    # Wait 2 seconds and verify timer has incremented
    sleep 2
    updated_time = timer_display.text
    assert_not_equal initial_time, updated_time, "Timer should be counting up"
  end

  test "timer shows no active activity when none exists" do
    visit root_path

    # Should show idle state
    assert_text "No active activity"
    assert_text "Timer is paused"

    timer_display = find("[data-timer-target='timerDisplay']")
    assert_equal "00:00:00", timer_display.text
  end

  test "starting new activity populates timer" do
    visit root_path

    # Fill out form
    fill_in "Activity name", with: "New Test Activity"
    select "Test Project", from: "Project"

    # Click start button
    click_button "Start"

    # Wait for page reload
    sleep 1

    # Timer should now be active and counting
    timer_display = find("[data-timer-target='timerDisplay']")
    assert timer_display.visible?
    assert_match /\d{2}:\d{2}:\d{2}/, timer_display.text

    assert_text "New Test Activity"
    assert_button "Stop"
  end
end
